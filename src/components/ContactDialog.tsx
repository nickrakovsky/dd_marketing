import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { emailInput } from "./email-fields";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

export function ContactDialog() {
  const { autocomplete, ...attributes } = emailInput;
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");
  const [pagePath] = useState(() => typeof window !== "undefined" ? window.location.pathname : "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Sending page path here too
        body: JSON.stringify({ email, message, type: "ContactUs", page: pagePath }),
      });

      if (!response.ok) throw new Error("Something went wrong");

      setIsSuccess(true);
      setEmail("");
      setMessage("");
    } catch {
      setError("Failed to submit. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button type="button" className="cursor-pointer text-primary hover:text-primary-glow transition-colors font-semibold bg-transparent border-0 p-0 font-inherit">
          Get in touch with our team
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] sm:rounded-none font-sans">
        <DialogHeader>
          <DialogTitle>Get in touch</DialogTitle>
          <DialogDescription>
            Tell us a bit about your needs and we'll reach out to help.
          </DialogDescription>
        </DialogHeader>

        {isSuccess ? (
          <div className="py-6 text-center space-y-4">
            <div className="text-green-600 font-medium text-lg">Thanks for reaching out!</div>
            <p className="text-sm text-muted-foreground">
              We've received your info and will be in touch shortly.
            </p>
            <Button 
              variant="outline" 
              onClick={() => setIsSuccess(false)}
              className="mt-4 rounded-none"
            >
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <p id="contact-notice" className="dd-demo-notice">
              By submitting this form, you agree to receive communications from DataDocks.
              You can unsubscribe at any time. <a href="/privacy-policy">Privacy policy</a>.
            </p>
            <div className="dd-email-fields">
              <input
                {...attributes}
                autoComplete={autocomplete}
                aria-label="Email address"
                aria-describedby="contact-notice"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Textarea
                aria-label="Message"
                placeholder="How can we help you?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={isLoading}
                className="resize-none rounded-none min-h-[100px] font-recoleta text-base border-0 bg-[#efe2d2] text-black px-4"
              />
            </div>
            
            {error && <p className="text-sm text-red-500">{error}</p>}
            
            <button type="submit" className="dd-action w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Sending...
                </>
              ) : (
                "Send Message"
              )}
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
