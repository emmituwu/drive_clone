import React from "react";
import { redirect } from "next/navigation";

import Sidebar from "@/components/Sidebar";
import MobileNavigation from "@/components/MobileNavigation";
import Header from "@/components/Header";
import { Toaster } from "@/components/ui/toaster";
import { getCurrentUser } from "@/lib/actions/user.actions";

export const dynamic = "force-dynamic";

const Layout = async ({ children }: { children: React.ReactNode }) => {
  const currentUser = await getCurrentUser();

  if (!currentUser) redirect("/sign-in");

  return (
    <main className="flex h-screen overflow-hidden">
      <Sidebar
        fullName={currentUser.fullName}
        avatar={currentUser.avatar}
        email={currentUser.email}
      />

      <section className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <MobileNavigation
          ownerId={currentUser.$id}
          accountId={currentUser.accountId}
          fullName={currentUser.fullName}
          avatar={currentUser.avatar}
          email={currentUser.email}
        />
        <Header
          userId={currentUser.$id}
          accountId={currentUser.accountId}
        />
        <div className="main-content">{children}</div>
      </section>

      <Toaster />
    </main>
  );
};

export default Layout;
