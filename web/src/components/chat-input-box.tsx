import {ChangeEvent, EventHandler, KeyboardEventHandler, useRef, useState} from "react";
import {Button} from "./ui/button";
import {SendIcon} from "lucide-react";
import {Textarea} from "./ui/textarea";

export function ChatInputBox({onSend, isLoading}: { onSend: (message: string) => Promise<void> | void; isLoading?: boolean }) {
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = async () => {
    if (!input.trim() || isSending || isLoading) return;
    
    const message = input.trim();
    setInput("");
    setIsSending(true);
    
    try {
      await onSend(message);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  function resizeTextArea(e: HTMLTextAreaElement) {
    e.style.height = "1px";
    e.style.height = e.scrollHeight + "px";
  }

  const onTextChange: EventHandler<ChangeEvent<HTMLTextAreaElement>> = (e) => {
    resizeTextArea(e.target);
    setInput(e.target.value);
  };

  const onKeyDown: KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
    if (e.key === "Enter") {
      const modKey = e.shiftKey || e.ctrlKey || e.metaKey || e.altKey;
      if (!modKey) {
        e.preventDefault();
        handleSend();
      }
    }
  };

  return (
      <div className={"flex flex-col gap-2"}>
        <div className="flex items-end gap-2">
          <Textarea
              ref={textAreaRef}
              className={"h-10 max-h-36 min-h-10 resize-none pr-10"}
              value={input}
              onChange={onTextChange}
              onKeyDown={onKeyDown}
              placeholder="Type your message..."
          />
          <Button onClick={handleSend} disabled={!input.trim() || isSending || isLoading}>
            <SendIcon className={"me-2 h-5 w-5"}/>
            {isSending || isLoading ? 'Sending...' : 'Send'}
          </Button>
        </div>
      </div>
  );
}