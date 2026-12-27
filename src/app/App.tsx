/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/layout/Layout";
import { AuthProvider } from "./providers/AuthProvider";
import { AppRoutes } from "./routes";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <TooltipProvider>
          <Layout>
            <AppRoutes />
          </Layout>
          <Toaster position="top-right" richColors />
        </TooltipProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}
