import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Bot, FileText, AlertTriangle, Upload, X } from "lucide-react";

const ticketFormSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(100, "Title must be less than 100 characters"),
  description: z.string().min(20, "Description must be at least 20 characters").max(2000, "Description must be less than 2000 characters"),
  priority: z.enum(["low", "medium", "high"]),
  attachments: z.array(z.string()).optional(),
});

type TicketFormData = z.infer<typeof ticketFormSchema>;

interface TicketFormProps {
  onSubmit: (data: TicketFormData) => void;
  isLoading?: boolean;
}

export function TicketForm({ onSubmit, isLoading = false }: TicketFormProps) {
  const [attachments, setAttachments] = useState<string[]>([]);

  const form = useForm<TicketFormData>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: {
      title: "",
      description: "",
      priority: "medium",
      attachments: [],
    },
  });

  const handleSubmit = (data: TicketFormData) => {
    onSubmit({
      ...data,
      attachments,
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      // In a real app, you'd upload files to a server and get URLs back
      // For now, we'll just simulate with file names
      const newAttachments = Array.from(files).map(file => file.name);
      setAttachments(prev => [...prev, ...newAttachments]);
    }
    // Reset the input
    event.target.value = "";
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const getFormProgress = () => {
    const values = form.getValues();
    let progress = 0;
    if (values.title?.length >= 5) progress += 25;
    if (values.description?.length >= 20) progress += 25;
    if (values.priority) progress += 25;
    if (form.formState.isValid) progress += 25;
    return progress;
  };

  const progress = getFormProgress();

  return (
    <div className="space-y-6">
      {/* Progress Indicator */}
      <Card className="bg-gradient-to-r from-primary/5 to-chart-1/5">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">Form Completion</span>
            <span className="text-sm text-muted-foreground">{progress}%</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-primary to-chart-1 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </CardContent>
      </Card>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="h-5 w-5" />
                <span>Ticket Information</span>
              </CardTitle>
              <CardDescription>
                Provide a clear title and detailed description of your issue.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Brief summary of your issue..."
                        data-testid="input-ticket-title"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      A concise summary that helps identify the issue quickly.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe your issue in detail. Include steps to reproduce, expected behavior, and any error messages..."
                        className="min-h-32"
                        data-testid="textarea-ticket-description"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide as much detail as possible. Include steps to reproduce, error messages, and screenshots if applicable.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Priority Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5" />
                <span>Priority Level</span>
              </CardTitle>
              <CardDescription>
                Help us understand the urgency of your issue.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-ticket-priority">
                          <SelectValue placeholder="Select priority level" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-chart-2 rounded-full"></div>
                            <span>Low - Can wait for next business day</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="medium">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-chart-3 rounded-full"></div>
                            <span>Medium - Should be addressed within 24 hours</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="high">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <span>High - Urgent, needs immediate attention</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* File Attachments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="h-5 w-5" />
                <span>Attachments</span>
              </CardTitle>
              <CardDescription>
                Upload screenshots, logs, or other relevant files to help us understand your issue.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="file-upload">Upload Files</Label>
                <div className="mt-2">
                  <input
                    id="file-upload"
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.gif,.pdf,.txt,.log,.zip"
                    onChange={handleFileUpload}
                    className="hidden"
                    data-testid="input-file-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('file-upload')?.click()}
                    className="w-full border-dashed"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Choose Files or Drop Here
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Supported formats: JPG, PNG, GIF, PDF, TXT, LOG, ZIP (max 10MB each)
                </p>
              </div>

              {attachments.length > 0 && (
                <div className="space-y-2">
                  <Label>Attached Files</Label>
                  <div className="space-y-1">
                    {attachments.map((filename, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-muted rounded-md">
                        <span className="text-sm font-medium text-foreground">{filename}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeAttachment(index)}
                          data-testid={`button-remove-attachment-${index}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Preview */}
          <Card className="bg-gradient-to-r from-primary/5 to-chart-1/5 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bot className="h-5 w-5 text-primary" />
                <span>AI Processing Preview</span>
              </CardTitle>
              <CardDescription>
                Our AI will automatically analyze your ticket once submitted.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-chart-1 rounded-lg flex items-center justify-center">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">Smart Assignment</div>
                    <div className="text-xs text-muted-foreground">Auto-assigned to best match</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-chart-2 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">Priority Analysis</div>
                    <div className="text-xs text-muted-foreground">AI validates priority level</div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-chart-3 rounded-lg flex items-center justify-center">
                    <FileText className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-foreground">Solution Suggestions</div>
                    <div className="text-xs text-muted-foreground">Automatic recommendations</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Submit */}
          <div className="flex justify-end space-x-4">
            <Button variant="outline" type="button" disabled={isLoading}>
              Save as Draft
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading || !form.formState.isValid}
              className="gradient-primary text-white"
              data-testid="button-submit-ticket"
            >
              {isLoading ? (
                <>
                  <Bot className="h-4 w-4 mr-2 animate-spin" />
                  Creating Ticket...
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4 mr-2" />
                  Create Ticket
                </>
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
