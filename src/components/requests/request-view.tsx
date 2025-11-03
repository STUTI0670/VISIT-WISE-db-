'use client';
import { Request } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Badge } from "../ui/badge";
import { format, parseISO } from "date-fns";
import { AuditTrail } from "./audit-trail";
import { useAuth } from "@/hooks/use-auth";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { Paperclip, Send, ThumbsDown, ThumbsUp, Lightbulb, FileWarning } from "lucide-react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";
import { generateBriefingNotes } from "@/ai/flows/generate-briefing-notes";
import { detectDataInconsistencies } from "@/ai/flows/data-inconsistency-detection";
import { Skeleton } from "../ui/skeleton";

interface RequestViewProps {
    request: Request;
}

export function RequestView({ request }: RequestViewProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [briefingNote, setBriefingNote] = useState<string | null>(null);
    const [inconsistencyReport, setInconsistencyReport] = useState<string | null>(null);
    const [summary, setSummary] = useState<string | null>(null);

    const [isBriefingLoading, setIsBriefingLoading] = useState(false);
    const [isInconsistencyLoading, setIsInconsistencyLoading] = useState(false);
    const [isSummaryLoading, setIsSummaryLoading] = useState(false);
    
    const isAssignee = user?.id === request.currentAssigneeId;

    useEffect(() => {
        const generateSummary = async () => {
            if (request.submittedData?.text) {
                setIsSummaryLoading(true);
                try {
                    const result = await generateBriefingNotes({ consolidatedReport: request.submittedData.text });
                    setSummary(result.briefingNote);
                } catch (error) {
                    // Fail silently
                    console.error("Failed to generate summary:", error);
                } finally {
                    setIsSummaryLoading(false);
                }
            }
        };
        generateSummary();
    }, [request.submittedData?.text]);


    const handleAction = (action: 'submit' | 'approve' | 'reject') => {
        toast({
            title: `Action: ${action.charAt(0).toUpperCase() + action.slice(1)}`,
            description: `The request has been ${action === 'submit' ? 'submitted' : action} and forwarded.`,
        });
    };

    const handleGenerateBriefing = async () => {
        setIsBriefingLoading(true);
        setBriefingNote(null);
        try {
            const result = await generateBriefingNotes({ consolidatedReport: request.submittedData?.text || "No data submitted." });
            setBriefingNote(result.briefingNote);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to generate briefing notes.' });
        } finally {
            setIsBriefingLoading(false);
        }
    };
    
    const handleDetectInconsistencies = async () => {
        setIsInconsistencyLoading(true);
        setInconsistencyReport(null);
        try {
            const result = await detectDataInconsistencies({ consolidatedReport: request.submittedData?.text || "No data submitted." });
            setInconsistencyReport(result.summary);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to detect inconsistencies.' });
        } finally {
            setIsInconsistencyLoading(false);
        }
    };

    const getStatusVariant = (status: Request['status']) => {
        switch (status) {
            case 'Completed': return 'default';
            case 'Rejected': return 'destructive';
            default: return 'secondary';
        }
    };
    
    const renderActionPanel = () => {
        if (!isAssignee || request.status === 'Completed' || request.status === 'Rejected') {
            return null;
        }

        if (['Division YP', 'State YP'].includes(user?.role || '')) {
            return (
                <Card>
                    <CardHeader>
                        <CardTitle>Submit Information</CardTitle>
                        <CardDescription>Please provide the requested information and attach relevant files.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                         <Textarea placeholder="Type your summary report here..." rows={8} />
                         <div className="grid w-full max-w-sm items-center gap-1.5">
                            <Label htmlFor="files">Attach Files</Label>
                            <Input id="files" type="file" multiple />
                        </div>
                         <div className="flex gap-2">
                            <Button onClick={() => handleAction('submit')}>
                                <Send className="mr-2 h-4 w-4" /> Submit for Approval
                            </Button>
                         </div>
                    </CardContent>
                </Card>
            );
        }

        // Approval roles
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Review & Action</CardTitle>
                    <CardDescription>Review the submitted data and approve or reject.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                     <Textarea placeholder="Add optional notes..." rows={3} />
                     <div className="flex gap-2">
                        <Button onClick={() => handleAction('approve')} className="bg-accent hover:bg-accent/90 text-accent-foreground">
                            <ThumbsUp className="mr-2 h-4 w-4" /> Approve & Forward
                        </Button>
                        <Button onClick={() => handleAction('reject')} variant="destructive">
                            <ThumbsDown className="mr-2 h-4 w-4" /> Reject
                        </Button>
                     </div>
                </CardContent>
            </Card>
        );
    };

    const renderAIPanels = () => {
        if (user?.role !== 'CEO NITI') return null;

        return (
            <>
                <Card>
                    <CardHeader>
                        <CardTitle>AI-Powered Briefing</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={handleGenerateBriefing} disabled={isBriefingLoading}>
                            <Lightbulb className="mr-2 h-4 w-4" /> {isBriefingLoading ? 'Generating...' : 'Generate Briefing Note'}
                        </Button>
                        {isBriefingLoading && <div className="mt-4 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>}
                        {briefingNote && <p className="mt-4 p-4 border rounded-md bg-muted text-sm">{briefingNote}</p>}
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle>AI Data Inconsistency Check</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={handleDetectInconsistencies} disabled={isInconsistencyLoading} variant="secondary">
                            <FileWarning className="mr-2 h-4 w-4" /> {isInconsistencyLoading ? 'Analyzing...' : 'Detect Inconsistencies'}
                        </Button>
                        {isInconsistencyLoading && <div className="mt-4 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-4 w-1/2" /></div>}
                        {inconsistencyReport && <p className="mt-4 p-4 border rounded-md bg-muted text-sm">{inconsistencyReport}</p>}
                    </CardContent>
                </Card>
            </>
        )
    }

    return (
        <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 grid gap-6">
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle className="text-2xl">{request.title}</CardTitle>
                                <CardDescription>Request ID: {request.id}</CardDescription>
                            </div>
                            <Badge variant={getStatusVariant(request.status)}>{request.status}</Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div><span className="font-semibold">State:</span> {request.state}</div>
                            <div><span className="font-semibold">Division:</span> {request.division}</div>
                            <div><span className="font-semibold">Created:</span> {format(parseISO(request.createdAt), 'PPP')}</div>
                            <div><span className="font-semibold">Due:</span> {format(parseISO(request.dueDate), 'PPP')}</div>
                        </div>
                        <Separator />
                        <p className="text-muted-foreground">{request.description}</p>
                    </CardContent>
                </Card>

                {request.submittedData && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Submitted Information</CardTitle>
                        </CardHeader>
                        <CardContent>
                            {isSummaryLoading ? (
                                <div className="space-y-2">
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-3/4" />
                                </div>
                            ) : (
                                summary && (
                                    <div className="mb-4 p-3 border rounded-md bg-muted/50 text-sm">
                                        <p className="font-semibold text-primary mb-2">AI Summary</p>
                                        <p className="text-muted-foreground">{summary}</p>
                                    </div>
                                )
                            )}
                            <p className="whitespace-pre-wrap">{request.submittedData.text}</p>
                            {request.submittedData.files && request.submittedData.files.length > 0 && (
                                <div className="mt-4">
                                    <h4 className="font-semibold mb-2">Attached Files:</h4>
                                    <ul className="space-y-2">
                                        {request.submittedData.files.map(file => (
                                            <li key={file} className="flex items-center">
                                                <Button variant="link" className="p-0 h-auto">
                                                    <Paperclip className="mr-2 h-4 w-4 text-muted-foreground" />
                                                    {file}
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {renderActionPanel()}
                {renderAIPanels()}
            </div>
            
            <div className="lg:col-span-1">
                <AuditTrail auditTrail={request.auditTrail} />
            </div>
        </div>
    );
}
