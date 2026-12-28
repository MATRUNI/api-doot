import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './style/core/tokens.css'
import './style/core/utilities.css'
import './style/core/primitives.css'
import App from './App.jsx'
import { RequestProvider } from './context/RequestContext.jsx'
import { LibraryProvider } from './context/LibraryContext.jsx'
import { UserProvider } from './context/UserContext.jsx'
import { ConfigApiProvider } from './context/ConfigureApiContext.jsx'
import { SocketProvider } from './context/SocketContext.jsx'
import { ShareProvider } from './context/ShareContext.jsx'
import { ProxyProvider } from './context/ProxyContext.jsx'
import { MobileProvider } from './context/MobileContext.jsx'
import { TabProvider } from './context/TabContext.jsx'
import { ConfirmProvider } from './context/ConfirmContext.jsx'
import { ContextMenuProvider } from './context/ContextMenuProvider.jsx'
import { TerminalProvider } from './context/TerminalProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MobileProvider>
      <ProxyProvider>
        <RequestProvider>
          <TabProvider>
            <ConfirmProvider>
              <LibraryProvider>
                <UserProvider>
                  <SocketProvider>
                    <ConfigApiProvider>
                      <ShareProvider>
                        <ContextMenuProvider>
                          <TerminalProvider>
                            <App />
                          </TerminalProvider>
                        </ContextMenuProvider>
                      </ShareProvider>
                    </ConfigApiProvider>
                  </SocketProvider>
                </UserProvider>
              </LibraryProvider>
            </ConfirmProvider>
          </TabProvider>
        </RequestProvider>
      </ProxyProvider>
    </MobileProvider>
  </StrictMode>
)
