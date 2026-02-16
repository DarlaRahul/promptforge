import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type Status = "idle" | "loading" | "success" | "error";

export default function StatusIndicator({ status, message }: { status: Status; message?: string }) {
  if (status === "idle") return null;

  return (
    <div className={cn(
      "flex items-center gap-2 rounded-lg px-3 py-2 text-sm",
      status === "loading" && "bg-primary/10 text-primary",
      status === "success" && "bg-success/10 text-success",
      status === "error" && "bg-destructive/10 text-destructive",
    )}>
      {status === "loading" && <Loader2 className="h-4 w-4 animate-spin" />}
      {status === "success" && <CheckCircle className="h-4 w-4" />}
      {status === "error" && <XCircle className="h-4 w-4" />}
      <span>{message || (status === "loading" ? "Processing..." : status === "success" ? "Done!" : "Error")}</span>
    </div>
  );
}
