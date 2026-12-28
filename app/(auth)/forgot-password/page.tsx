import { redirect } from "next/navigation";

// Password flows return once real accounts exist. In guest mode there is no password.
export default function Page() {
    redirect("/login");
}
