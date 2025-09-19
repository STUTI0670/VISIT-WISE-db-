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
import { useState } from "react";
import { generateBriefingNotes } from "@/ai/flows/generate-briefing-notes";
import { detectDataInconsistencies } from "@/ai/flows/data-inconsistency-detection";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";

interface RequestViewProps {
    request: Request;
}

export function RequestView({ request }: RequestViewProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [briefingNote, setBriefingNote] = useState<string | null>(null);
    const [inconsistencyReport, setInconsistencyReport] = useState<string | null>(null);
    const [isBriefingLoading, setIsBriefingLoading] = useState(false);
    const [isInconsistencyLoading, setIsInconsistencyLoading] = useState(false);

    const isAssignee = user?.id === request.currentAssigneeId;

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

    const renderDemographicInputs = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input placeholder="Total population (in million)" />
            <Input placeholder="Decadal Growth (%)" />
            <Input placeholder="Population density (per sq. km.)" />
            <Input placeholder="Projected Total Population '000" />
            <Input placeholder="Sex Ratio at Birth" />
            <Input placeholder="Total Fertility Rate" />
            <Input placeholder="Birth rate" />
            <Input placeholder="Death Rate" />
            <Input placeholder="Maternal Mortality Ratio" />
            <Input placeholder="Infant Mortality Rate" />
        </div>
    );

    const renderHealthResourceInputs = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input placeholder="Health Worker (Female)/ANM at Sub-Centres (SCs), Rural" />
            <Input placeholder="Health Worker (Male) at Sub-Centres (SCs), Rural" />
            <Input placeholder="Doctors at PHCs" />
            <Input placeholder="Total specialists at CHCs" />
        </div>
    );

    const renderPhysicalProgressInputs = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input placeholder="ASHA in position with drug kits (Rural)" />
            <Input placeholder="ASHA in position with drug kits (Urban)" />
            <Input placeholder="ASHAs in position received 6th and 7th Module training" />
            <Input placeholder="Sub-Centre without ANM" />
            <Input placeholder="Sub Centre is functional with Second ANM" />
            <Input placeholder="PHCs functioning on 24x7 basis" />
            <Input placeholder="CHCs functioning on 24x7 basis" />
        </div>
    );

    const renderFinancialProgressInputs = () => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input placeholder="Allocation (by GOI)" />
            <Input placeholder="Release (by GOI)" />
            <Input placeholder="Expenditure (by State)" />
        </div>
    );
    
    const renderAyushmanBharatInputs = () => (
        <div className="grid grid-cols-1 gap-4">
            <Input placeholder="Issued Ayushman Cards" />
            <Input placeholder="Total Empanelled Hospitals" />
            <Input placeholder="Total number of Authorised Hospital Admissions till date" />
        </div>
    );

    const renderMaternalHealthInputs = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input placeholder="Institutional Delivery (for total Birth)" />
            <Input placeholder="C-Section Delivery" />
        </div>
    );

    const renderInfantChildHealthInputs = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input placeholder="Full Immunization Coverage" />
            <Input placeholder="Children with Diarrhoea" />
        </div>
    );

    const renderCommunicableDiseasesInputs = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input placeholder="TB Notification Rate" />
            <Input placeholder="Malaria Annual Parasite Incidence" />
        </div>
    );

    const renderNonCommunicableDiseasesInputs = () => (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input placeholder="Hypertension Screening" />
            <Input placeholder="Diabetes Screening" />
        </div>
    );

    const renderActionPanel = () => {
        if (!isAssignee || request.status === 'Completed' || request.status === 'Rejected') {
            return null;
        }

        if (user?.role === 'Division YP') {
            return (
                <Card>
                    <CardHeader>
                        <CardTitle>Submit Report</CardTitle>
                        <CardDescription>Please provide the requested information and attach relevant files.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Accordion type="multiple" className="w-full">
                            <AccordionItem value="item-1">
                                <AccordionTrigger>1. Health and Demographic Indicators</AccordionTrigger>
                                <AccordionContent>{renderDemographicInputs()}</AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-2">
                                <AccordionTrigger>2. Maternal Health</AccordionTrigger>
                                <AccordionContent>{renderMaternalHealthInputs()}</AccordionContent>
                            </AccordionItem>
                             <AccordionItem value="item-3">
                                <AccordionTrigger>3. New-born, Infant & Child Health</AccordionTrigger>
                                <AccordionContent>{renderInfantChildHealthInputs()}</AccordionContent>
                            </AccordionItem>
                             <AccordionItem value="item-4">
                                <AccordionTrigger>4. Communicable Diseases</AccordionTrigger>
                                <AccordionContent>{renderCommunicableDiseasesInputs()}</AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-5">
                                <AccordionTrigger>5. Non-Communicable Diseases (NCDs) and Injuries</AccordionTrigger>
                                <AccordionContent>{renderNonCommunicableDiseasesInputs()}</AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-6">
                                <AccordionTrigger>6. Health-Human Resource (Rural)</AccordionTrigger>
                                <AccordionContent>{renderHealthResourceInputs()}</AccordionContent>
                            </AccordionItem>
                             <AccordionItem value="item-7">
                                <AccordionTrigger>7. Salient Features of Physical Progress under NHM</AccordionTrigger>
                                <AccordionContent>{renderPhysicalProgressInputs()}</AccordionContent>
                            </AccordionItem>
                             <AccordionItem value="item-8">
                                <AccordionTrigger>8. Financial Progress under NRHM</AccordionTrigger>
                                <AccordionContent>{renderFinancialProgressInputs()}</AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="item-9">
                                <AccordionTrigger>9. Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana (AB-PMJAY)</AccordionTrigger>
                                <AccordionContent>{renderAyushmanBharatInputs()}</AccordionContent>
                            </AccordionItem>
                        </Accordion>
                        <Separator />
                        <Textarea placeholder="Add a summary or any additional notes..." rows={4} />
                        <div className="grid w-full max-w-sm items-center gap-1.5">
                            <Label htmlFor="files">Attach Files</Label>
                            <Input id="files" type="file" multiple />
                        </div>
                        <Button onClick={() => handleAction('submit')}>
                            <Send className="mr-2 h-4 w-4" /> Submit for Approval
                        </Button>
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
