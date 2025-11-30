import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import CodeEditor from "@/components/CodeEditor";
import ChatMessage from "@/components/ChatMessage";
import { Play, Send, Loader2, Plus } from "lucide-react";
import { toast } from "sonner";

export default function Playground() {
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [chatInput, setChatInput] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const { data: conversations, refetch: refetchConversations } = trpc.conversations.list.useQuery();
  const { data: messages, refetch: refetchMessages } = trpc.messages.list.useQuery(
    { conversationId: selectedConversation! },
    { enabled: !!selectedConversation }
  );
  const { data: executions, refetch: refetchExecutions } = trpc.codeExecution.list.useQuery(
    { conversationId: selectedConversation! },
    { enabled: !!selectedConversation }
  );

  const createConversation = trpc.conversations.create.useMutation({
    onSuccess: (data) => {
      setSelectedConversation(data.id);
      refetchConversations();
      toast.success("New conversation created");
    },
  });

  const executeCode = trpc.codeExecution.execute.useMutation({
    onSuccess: (result) => {
      if (result.status === "success") {
        toast.success("Code executed successfully");
      } else {
        toast.error("Code execution failed");
      }
      refetchExecutions();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const sendMessage = trpc.ai.chat.useMutation({
    onSuccess: () => {
      refetchMessages();
      setChatInput("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  useEffect(() => {
    if (conversations && conversations.length > 0 && !selectedConversation) {
      setSelectedConversation(conversations[0].id);
    }
  }, [conversations, selectedConversation]);

  const handleNewConversation = () => {
    createConversation.mutate({
      title: `Conversation ${(conversations?.length || 0) + 1}`,
    });
  };

  const handleExecuteCode = async () => {
    if (!selectedConversation) {
      toast.error("Please select a conversation first");
      return;
    }

    if (!code.trim()) {
      toast.error("Please enter some code to execute");
      return;
    }

    setIsExecuting(true);
    try {
      await executeCode.mutateAsync({
        conversationId: selectedConversation,
        code,
        language,
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSendMessage = async () => {
    if (!selectedConversation) {
      toast.error("Please select a conversation first");
      return;
    }

    if (!chatInput.trim()) {
      return;
    }

    setIsSending(true);
    try {
      await sendMessage.mutateAsync({
        conversationId: selectedConversation,
        message: chatInput,
      });
    } finally {
      setIsSending(false);
    }
  };

  const latestExecution = useMemo(() => {
    if (!executions || executions.length === 0) return null;
    return executions[0];
  }, [executions]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Please log in to continue</CardTitle>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">AI Coding Platform</h1>
          <Button onClick={handleNewConversation} disabled={createConversation.isPending}>
            <Plus className="mr-2 h-4 w-4" />
            New Conversation
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Code Editor</CardTitle>
                  <div className="flex items-center gap-2">
                    <Select value={language} onValueChange={setLanguage}>
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="python">Python</SelectItem>
                        <SelectItem value="javascript">JavaScript</SelectItem>
                        <SelectItem value="nodejs">Node.js</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button onClick={handleExecuteCode} disabled={isExecuting || !selectedConversation}>
                      {isExecuting ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Play className="mr-2 h-4 w-4" />
                      )}
                      Run Code
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <CodeEditor value={code} onChange={setCode} language={language} height="500px" />
              </CardContent>
            </Card>

            {latestExecution && (
              <Card>
                <CardHeader>
                  <CardTitle>Execution Result</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Status:</span>
                      <span
                        className={`text-sm px-2 py-1 rounded ${
                          latestExecution.status === "success"
                            ? "bg-green-500/20 text-green-700 dark:text-green-300"
                            : "bg-red-500/20 text-red-700 dark:text-red-300"
                        }`}
                      >
                        {latestExecution.status}
                      </span>
                      {latestExecution.executionTimeMs && (
                        <span className="text-sm text-muted-foreground">
                          ({latestExecution.executionTimeMs}ms)
                        </span>
                      )}
                    </div>
                    {latestExecution.output && (
                      <div>
                        <span className="text-sm font-medium">Output:</span>
                        <pre className="mt-1 p-3 bg-muted rounded text-sm overflow-x-auto">
                          {latestExecution.output}
                        </pre>
                      </div>
                    )}
                    {latestExecution.error && (
                      <div>
                        <span className="text-sm font-medium text-red-600 dark:text-red-400">Error:</span>
                        <pre className="mt-1 p-3 bg-red-500/10 rounded text-sm overflow-x-auto text-red-700 dark:text-red-300">
                          {latestExecution.error}
                        </pre>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-1">
            <Card className="h-[calc(100vh-8rem)]">
              <CardHeader>
                <CardTitle>AI Assistant</CardTitle>
                {selectedConversation && (
                  <p className="text-sm text-muted-foreground">
                    Conversation #{selectedConversation}
                  </p>
                )}
              </CardHeader>
              <CardContent className="flex flex-col h-[calc(100%-5rem)]">
                <ScrollArea className="flex-1 pr-4">
                  <div className="space-y-4">
                    {messages && messages.length > 0 ? (
                      messages.map((msg) => (
                        <ChatMessage
                          key={msg.id}
                          role={msg.role}
                          content={msg.content}
                          timestamp={msg.createdAt}
                        />
                      ))
                    ) : (
                      <div className="text-center text-muted-foreground py-8">
                        No messages yet. Start a conversation!
                      </div>
                    )}
                  </div>
                </ScrollArea>
                <Separator className="my-4" />
                <div className="flex gap-2">
                  <Input
                    placeholder="Ask the AI assistant..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    disabled={!selectedConversation || isSending}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!selectedConversation || isSending || !chatInput.trim()}
                  >
                    {isSending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
