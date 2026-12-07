import Link from "next/link";
import { Shell } from "@/components/shell";

export default function NotFound() {
  return (
    <Shell current={null}>
      <h1>That page is not in the demo</h1>
      <p>
        <Link href="/">Back to the overview</Link>
      </p>
    </Shell>
  );
}
