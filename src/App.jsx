import { useContext, useEffect, useState } from 'react'
import {createBrowserRouter,RouterProvider} from 'react-router-dom'
import Home from './components/Home'
import Endpoints from './components/Endpoints'
import Docs from './components/Docs'
import Console from './components/Console'
import FetchComponent from './components/FetchComponent'
import HomeHero from './components/HomeHero'
import Auth from './components/Auth'
import NotFound from './components/NotFound'
import { LibraryContext } from './context/LibraryContext'
import { UserContext } from './context/UserContext'
import { me } from './services/AuthCall'
import StartBootLoader from './components/StartBootLoader'
import UserProfileManifest from './components/UserProfileManifest'
import { customFetch } from './services/customFetch'
import ApiDocumentationModal from './components/ApiDocumentationModal'
import CommMatrixShell from './components/socket/CommMatrixShell'

import GlobalNotificationToast from './components/GlobalNotificationToast'
import FloatingSharedIndicator from './components/FloatingSharedIndicator'
import SharedInboxModal from './components/SharedInboxModal'
import ProxyDownloadModal from './components/ProxyDownloadModal'
import { ProxyContext } from './context/ProxyContext'
import { Outlet } from 'react-router-dom';
import { ShareContext } from './context/ShareContext'
import Onboarding from './components/Onboarding'
import CssPlayground from './components/CssPlayground'
import RoleRoute from './components/RoleRoute'
import DevStudio from './components/DevStudio'
import AdminPanel from './components/AdminPanel'
const router=new createBrowserRouter([
  {
    element:<AppLayout />,
    children:[
    {
      path:'/',
      element:<Home/>,
      errorElement:<NotFound />,
      children:[
        {
          path:'',
          element:<HomeHero/>
        },
        {
          path:'/endpoints',
          element:<Endpoints/>
        },
        {
          path:'/docs',
          element:<Docs/>
        },
        {
          path:'/console',
          element:<Console/>
        },
        {
          path:'/fetch',
          element:<FetchComponent/>,
          children: [
            {
              path: 'api/:id',
              element: <ApiDocumentationModal/>
            }
          ]
        },
        {
          path:'/auth',
          element:<Auth/>
        },
        {
          path:'/chat',
          element:<CommMatrixShell/>
        },
        {
          path:'/onboarding',
          element:<Onboarding/>
        },
        {
          path:'/profile',
          element:<UserProfileManifest/>
        },
        {
          path:'/studio',
          element: (
            <RoleRoute allowedRoles={['dev', 'admin']}>
              <DevStudio />
            </RoleRoute>
          )
        },
        {
          path:'/admin',
          element: (
            <RoleRoute allowedRoles={['admin']}>
              <AdminPanel />
            </RoleRoute>
          )
        },
        {
          path:'/css-playground',
          element:<CssPlayground/>
        },
        {
          path:'*',
          element:<NotFound />
        }
      ]
    },
    {
      path:'*',
      element:<NotFound />
    }
  ]}
])

function AppContent() {
  const {setAPIList} =useContext(LibraryContext)
  const {user, setUser} = useContext(UserContext)
  const {setSentShares} = useContext(ShareContext)
  const [isBooting, setIsBooting]=useState(true);

  useEffect(()=>{
    async function initAPIs() {
      try 
      {
        await Promise.all([
          (async()=>{
            try 
            {
              const [healthRes, apiRes] = await Promise.all([
                customFetch(import.meta.env.VITE_BACKEND_URL + "/health",{
                  headers:{
                    'x-api-key':import.meta.env.VITE_BACKEND_KEY
                  }
                }),
                customFetch(import.meta.env.VITE_BACKEND_URL + "/api",{
                  headers:{
                    'x-api-key':import.meta.env.VITE_BACKEND_KEY
                  }
                })
              ]);
              if (!healthRes.ok) console.warn("Health check failed");
              const APIobj = await apiRes.json();
      
              setAPIList(APIobj.data);
            } 
            catch (error) 
            {
              console.error("Error initializing APIs:", error);  
            }
          })(),
          (async()=>{
            try 
            {
              const user = await me();
              const userData = user?.data || user;
              setUser({ username: userData.username, role: userData.role || 'user' });
              setSentShares(userData.sharedDataId)
            } 
            catch (error) 
            {
              setUser(null);
              setSentShares("")
            }
          })()
        ])
      } 
      catch (globalErr) 
      {
        console.error("Global boot initialization failure:", globalErr);
      }
      finally
      {
        setIsBooting(false)
      }
    }
    initAPIs()
  },[setAPIList,setUser])

  useEffect(() => {
    const handleSessionExpired = (e) => {
      const shouldRedirect = Boolean(user || e?.detail?.redirect);
      if (!shouldRedirect) return;

      setUser(null);
      setSentShares("");

      const path = window.location.pathname;
      if (path !== '/auth' && path !== '/onboarding') {
        router.navigate('/auth', { replace: true });
      }
    };

    window.addEventListener('auth:expired', handleSessionExpired);
    return () => window.removeEventListener('auth:expired', handleSessionExpired);
  }, [user, setUser, setSentShares]);

  useEffect(() => {
    const vyom = typeof window !== 'undefined' ? window.vyom : null;
    if (!vyom?.on) return;

    const handleDeepLink = (payload) => {
      const rawUrl = typeof payload === 'string' ? payload : payload?.url;
      if (!rawUrl) return;
      try {
        const stripped = rawUrl.replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '');
        const qIdx = stripped.indexOf('?');
        const hIdx = stripped.indexOf('#');
        const cutIdx = qIdx >= 0 && hIdx >= 0 ? Math.min(qIdx, hIdx) : Math.max(qIdx, hIdx);
        const pathPart = (cutIdx >= 0 ? stripped.slice(0, cutIdx) : stripped).replace(/^\/+/, '');
        const suffix = cutIdx >= 0 ? stripped.slice(cutIdx) : '';
        router.navigate(`/${pathPart}${suffix}`);
      } catch {
        // Ignore malformed deep links
      }
    };

    const off = vyom.on('app:deep-link', handleDeepLink);
    return () => {
      if (typeof off === 'function') off();
      else vyom.off?.('app:deep-link', handleDeepLink);
    };
  }, []);

  if(isBooting)
    return <StartBootLoader/>
  return <RouterProvider router={router}/>
}
import KernelTerminal from './components/terminal/KernelTerminal'

function AppLayout() {
  const [isInboxOpen, setIsInboxOpen] = useState(false);
  const { isProxyModalOpen, setIsProxyModalOpen } = useContext(ProxyContext);

  return (
    <>
      <Outlet />

      <GlobalNotificationToast />

      <KernelTerminal />

      <FloatingSharedIndicator
        onOpenInbox={() => setIsInboxOpen(true)}
      />

      <SharedInboxModal
        isOpen={isInboxOpen}
        onClose={() => setIsInboxOpen(false)}
      />

      <ProxyDownloadModal
        isOpen={isProxyModalOpen}
        onClose={() => setIsProxyModalOpen(false)}
      />
    </>
  );
}

function App() {
  return (
      <AppContent />
  )
}

export default App