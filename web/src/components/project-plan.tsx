import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

export interface ProjectPlanDeliverable {
    title: string;
    description: string;
}

export interface ProjectPlanWorkstream {
    title: string;
    description: string;
    deliverables: ProjectPlanDeliverable[];
}

export interface ProjectPlanData {
    workstreams: ProjectPlanWorkstream[];
}

interface ProjectPlanProps {
    data: ProjectPlanData;
    className?: string;
}

export function ProjectPlan({ data, className }: ProjectPlanProps) {
    const [expandedWorkstreams, setExpandedWorkstreams] = useState<Set<number>>(new Set([0]));

    const toggleWorkstream = (index: number) => {
    const newExpanded = new Set(expandedWorkstreams);
    if (newExpanded.has(index)) {
        newExpanded.delete(index);
    } else {
        newExpanded.add(index);
    }
    setExpandedWorkstreams(newExpanded);
    };

    return (
    <div className={cn("border rounded-lg bg-card text-card-foreground shadow-sm", className)}>
        <div className="p-4 border-b">
            <h3 className="text-lg font-semibold">Project Workstreams</h3>
        </div>
        
        <div className="divide-y">
            {data.workstreams.map((workstream, workstreamIndex) => {
                const isExpanded = expandedWorkstreams.has(workstreamIndex);
                const workstreamLetter = String.fromCharCode(65 + workstreamIndex); // A, B, C, etc.
                
                return (
                    <div key={workstreamIndex} className="border-0">
                        <button
                        onClick={() => toggleWorkstream(workstreamIndex)}
                        className="w-full text-left p-4 hover:bg-muted/50 hover:text-white transition-colors flex items-center gap-3"
                        >
                            <div className="flex items-center gap-3 flex-1">
                                <div className="w-8 h-8 rounded-full bg-muted-foreground flex items-center justify-center text-sm font-medium">
                                {workstreamLetter}
                                </div>
                                <div className="flex-1">
                                <h4 className="font-medium text-base">{workstream.title}</h4>
                                <p className="text-sm text-base mt-1">
                                    {workstream.description}
                                </p>
                                </div>
                            </div>
                            {isExpanded ? (
                                <ChevronDown className="w-4 h-4 text-base" />
                            ) : (
                                <ChevronRight className="w-4 h-4 text-base" />
                            )}
                        </button>
                        
                        {isExpanded && workstream.deliverables && workstream.deliverables.length > 0 && (
                        <div className="px-4 pb-4">
                            <div className="ml-11">
                            <h5 className="font-medium text-md mb-3">Deliverables</h5>
                            <div className="space-y-3">
                                {workstream.deliverables.map((deliverable, deliverableIndex) => (
                                    <div key={deliverableIndex} className="flex gap-3">
                                        <div className="flex-1">
                                            <h6 className="font-medium text-sm">{deliverable.title}</h6>
                                            <p className="text-sm text-muted-foreground mt-1">
                                                {deliverable.description}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            </div>
                        </div>
                        )}
                    </div>
                );
            })}
        </div>
    </div>
    );
}
