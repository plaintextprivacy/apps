import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { ToolsIndexPage } from '@/pages/ToolsIndexPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { AppTrafficPage } from '@/tools/app-traffic/AppTrafficPage'

export const App = () => (
  <BrowserRouter>
    <Layout>
      <Routes>
        <Route path='/' element={<ToolsIndexPage />} />
        <Route path='/app-traffic' element={<AppTrafficPage />} />
        <Route path='*' element={<NotFoundPage />} />
      </Routes>
    </Layout>
  </BrowserRouter>
)
