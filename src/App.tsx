
import './App.css'
import 'react-toastify/dist/ReactToastify.css';
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import NotFound from './page/NotFound'
import Settings from './page/layout/Settings'
import MounterCTPage from './page/CTMounter'
import authService from './services/auth.service';
import LoginPage from './page/Login';
import { Navigate } from 'react-router-dom';
import TargetPage from './page/Target';
import ConfigPath from './page/ConfigPath';
function App() {
  const acc = authService.getCurrentUser();
  
  const authPath = createBrowserRouter([
    {
      path:"/",
      element:<Navigate to="/settings/target"/>
    },
    {
      element: <Settings />,
      children: [
        {
          path: "/settings/target",
          element: <TargetPage/>
        },
        {
          path: "/settings/ct",
          element: <MounterCTPage />,
        }
        ,
        // เพิ่มมา
        {
          path: "/settings/config",
          element: <ConfigPath />,
        }
      ]
    },
    {
      path: "*",
      element: <NotFound />
    }
  ])
const noAuthPath = createBrowserRouter([
  {
    path:"/",
    element :<LoginPage/>
  },
    {
      path: "*",
      element: <NotFound />
    }
])
let router =acc ? authPath : noAuthPath

  return (
    <RouterProvider router={router}/>
    // <BrowserRouter>
    //   <Routes>
    //     <Route path='/' element={<>Log in</>} />
    //     <Route element={<Settings />}>
    //       <Route path='/settings/target' element={<>Target</>} />
    //       <Route path='/settings/ct' element={<MounterCTPage />} />
    //     </Route>
    //     <Route path='*' element={<NotFound />} />
    //   </Routes>
    // </BrowserRouter>

  )
}

export default App
