import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import {
  createConversation,
  getConversationsByUserId,
  getConversationById,
  updateConversationTitle,
  createMessage,
  getMessagesByConversationId,
  createCodeExecution,
  updateCodeExecution,
  getCodeExecutionsByConversationId,
  getActiveAiModels,
  getAiModelById,
} from "./db";
import { executeCode, validateCode } from "./codeExecution";
import { generateAIResponse, formatMessagesForAI } from "./aiService";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  conversations: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getConversationsByUserId(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          title: z.string().min(1).max(255),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const id = await createConversation({
          userId: ctx.user.id,
          title: input.title,
        });
        return { id };
      }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getConversationById(input.id);
      }),

    updateTitle: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().min(1).max(255),
        })
      )
      .mutation(async ({ input }) => {
        await updateConversationTitle(input.id, input.title);
        return { success: true };
      }),
  }),

  messages: router({
    list: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .query(async ({ input }) => {
        return getMessagesByConversationId(input.conversationId);
      }),

    create: protectedProcedure
      .input(
        z.object({
          conversationId: z.number(),
          role: z.enum(["user", "assistant", "system"]),
          content: z.string(),
          modelId: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const id = await createMessage(input);
        return { id };
      }),
  }),

  codeExecution: router({
    execute: protectedProcedure
      .input(
        z.object({
          conversationId: z.number(),
          code: z.string(),
          language: z.string(),
          messageId: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const validation = validateCode(input.code, input.language);
        if (!validation.valid) {
          throw new Error(validation.error);
        }

        const executionId = await createCodeExecution({
          conversationId: input.conversationId,
          messageId: input.messageId,
          language: input.language,
          code: input.code,
          status: "running",
        });

        try {
          const result = await executeCode(input.code, input.language);

          await updateCodeExecution(executionId, {
            output: result.output,
            error: result.error,
            status: result.status,
            executionTimeMs: result.executionTimeMs,
          });

          return {
            id: executionId,
            ...result,
          };
        } catch (error: unknown) {
          const err = error as { message?: string };
          await updateCodeExecution(executionId, {
            error: err.message || "Execution failed",
            status: "error",
          });
          throw error;
        }
      }),

    list: protectedProcedure
      .input(z.object({ conversationId: z.number() }))
      .query(async ({ input }) => {
        return getCodeExecutionsByConversationId(input.conversationId);
      }),
  }),

  ai: router({
    chat: protectedProcedure
      .input(
        z.object({
          conversationId: z.number(),
          message: z.string(),
          modelId: z.number().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const userMessageId = await createMessage({
          conversationId: input.conversationId,
          role: "user",
          content: input.message,
        });

        const conversationHistory = await getMessagesByConversationId(
          input.conversationId
        );

        const messages = formatMessagesForAI(
          conversationHistory.map(msg => ({
            role: msg.role,
            content: msg.content,
          }))
        );

        const aiResponse = await generateAIResponse(messages);

        const assistantMessageId = await createMessage({
          conversationId: input.conversationId,
          role: "assistant",
          content: aiResponse,
          modelId: input.modelId,
        });

        return {
          userMessageId,
          assistantMessageId,
          response: aiResponse,
        };
      }),

    models: protectedProcedure.query(async () => {
      return getActiveAiModels();
    }),
  }),
});

export type AppRouter = typeof appRouter;
