import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { HashRouter } from "react-router-dom"

import "./index.css"
import App from "./App.tsx"
import { AppStoreProvider } from "@/store"
import { PolishedToaster } from "@/components/ui/halo-toast"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <HashRouter>
      <AppStoreProvider>
        <App />
        <PolishedToaster theme="light" />
      </AppStoreProvider>
    </HashRouter>
  </StrictMode>
)
