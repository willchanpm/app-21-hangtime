import Link from "next/link";
export default function MemberHeader() {
  return (
    <header className="memberBar">
      <Link href="/">◢ HANGTIME</Link>
      <Link href="/">All gyms →</Link>
    </header>
  );
}
