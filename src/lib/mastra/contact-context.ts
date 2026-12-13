import { recipientKey } from "@/lib/request-quota";
import { RequestContext } from "@mastra/core/request-context";

// Keep quota and address checks outside the model's input schema. An address
// in an assistant reply, tool result or retrieved memory cannot authorize a send.
export function createContactContext(ipKey: string, visitorMessage: string) {
  const context = new RequestContext();
  context.set("contactIpKey", ipKey);
  const addresses = visitorMessage.match(/[\w.!#$%&'*+/=?^_`{|}~-]+@[\w.-]+\.[a-z]{2,}\b/gi);
  if (addresses?.length === 1) {
    context.set("contactRecipient", recipientKey(addresses[0]));
  }
  return context;
}
