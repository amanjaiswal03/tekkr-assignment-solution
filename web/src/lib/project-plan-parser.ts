import { ProjectPlanData } from '../components/project-plan';

export interface MessagePart {
  type: 'text' | 'project-plan';
  content: string;
  projectPlan?: ProjectPlanData;
}

/**
 * Parse a message that may contain <project-plan> tags with JSON data
 * Returns an array of message parts that can be rendered individually
 */
export function parseMessageWithProjectPlan(message: string): MessagePart[] {
  const parts: MessagePart[] = [];
  
  // Regular expression to match <project-plan>...</project-plan> tags
  const projectPlanRegex = /<project-plan>([\s\S]*?)<\/project-plan>/g;
  
  let lastIndex = 0;
  let match;
  
  while ((match = projectPlanRegex.exec(message)) !== null) {
    if (match.index > lastIndex) {
      const textContent = message.substring(lastIndex, match.index).trim();
      if (textContent) {
        parts.push({
          type: 'text',
          content: textContent
        });
      }
    }
    
    // Parse the project plan JSON
    try {
      const jsonContent = match[1].trim();
      const projectPlanData = JSON.parse(jsonContent);
      
      // Convert the parsed data to our expected format
      const convertedData = convertProjectPlanFormat(projectPlanData);
      
      parts.push({
        type: 'project-plan',
        content: match[0],
        projectPlan: convertedData
      });
    } catch (error) {
      console.error('Failed to parse project plan JSON:', error);
      // If parsing fails, treat it as regular text
      parts.push({
        type: 'text',
        content: match[0]
      });
    }
    
    lastIndex = match.index + match[0].length;
  }
  
  // Add any remaining text after the last project plan tag
  if (lastIndex < message.length) {
    const textContent = message.substring(lastIndex).trim();
    if (textContent) {
      parts.push({
        type: 'text',
        content: textContent
      });
    }
  }
  
  // If no project plan tags were found, return the entire message as text
  if (parts.length === 0) {
    parts.push({
      type: 'text',
      content: message
    });
  }
  
  return parts;
}

// convert the project plan format from the system prompt to the format expected by the component
function convertProjectPlanFormat(data: any): ProjectPlanData {
  return {
    workstreams: data.project_workstreams.map((workstream: any) => ({
      title: workstream.title,
      description: workstream.description,
      deliverables: workstream.deliverables.map((deliverable: any) => ({
        title: deliverable.title,
        description: deliverable.description
      }))
    }))
  };
}
