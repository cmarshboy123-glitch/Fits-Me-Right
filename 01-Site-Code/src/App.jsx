import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'

const GuidedFlow = lazy(() => import('./pages/GuidedFlow'))
const CobblerCorner = lazy(() => import('./pages/CobblerCorner'))
const JustJewels = lazy(() => import('./pages/JustJewels'))
const NewCreatives = lazy(() => import('./pages/NewCreatives'))
const Shop = lazy(() => import('./pages/Shop'))
const FastDelivery = lazy(() => import('./pages/FastDelivery'))
const BodyTypeShop = lazy(() => import('./pages/BodyTypeShop'))
const Concierge = lazy(() => import('./pages/Concierge'))
const FitGuide = lazy(() => import('./pages/FitGuide'))
const ThriftyShopper = lazy(() => import('./pages/ThriftyShopper'))
const ThriftCorner = lazy(() => import('./pages/ThriftCorner'))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const Bag = lazy(() => import('./pages/Bag'))
const Profiles = lazy(() => import('./pages/Profiles'))
const LookBook = lazy(() => import('./pages/LookBook'))
const Match = lazy(() => import('./pages/Match'))
const SignIn = lazy(() => import('./pages/SignIn'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'))
const ResetPassword = lazy(() => import('./pages/ResetPassword'))
const Account = lazy(() => import('./pages/Account'))
const MyItems = lazy(() => import('./pages/MyItems'))
const RecentlyViewedPage = lazy(() => import('./pages/RecentlyViewedPage'))
const Piece = lazy(() => import('./pages/Piece'))
const GetApp = lazy(() => import('./pages/GetApp'))
const Stylists = lazy(() => import('./pages/Stylists'))
const StylistProfile = lazy(() => import('./pages/StylistProfile'))
const StylistDashboard = lazy(() => import('./pages/StylistDashboard'))
const StylistClient = lazy(() => import('./pages/StylistClient'))
const OwnerStylists = lazy(() => import('./pages/OwnerStylists'))
const OwnerOrders = lazy(() => import('./pages/OwnerOrders'))
const OwnerEmails = lazy(() => import('./pages/OwnerEmails'))
const OrderRequest = lazy(() => import('./pages/OrderRequest'))
const Orders = lazy(() => import('./pages/Orders'))
const OrderDetail = lazy(() => import('./pages/OrderDetail'))
const EmailLink = lazy(() => import('./pages/EmailLink'))
const About = lazy(() => import('./pages/About'))
const Help = lazy(() => import('./pages/Help'))
const Contact = lazy(() => import('./pages/Contact'))
const DeliveryReturns = lazy(() => import('./pages/DeliveryReturns'))
const Accessibility = lazy(() => import('./pages/Accessibility'))
const Legal = lazy(() => import('./pages/Legal'))
const Admin = lazy(() => import('./pages/Admin'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="style/:step" element={<GuidedFlow />} />
        <Route path="cobbler-corner" element={<CobblerCorner />} />
        <Route path="just-jewels" element={<JustJewels />} />
        <Route path="thrifty-shopper" element={<ThriftyShopper />} />
        <Route path="thrift-corner" element={<ThriftCorner />} />
        <Route path="creative-corner" element={<NewCreatives />} />
        <Route path="creative-feature" element={<Navigate to="/creative-corner" replace />} />
        <Route path="new-creatives" element={<Navigate to="/creative-corner" replace />} />
        <Route path="shop" element={<Shop />} />
        <Route path="fast" element={<FastDelivery />} />
        <Route path="body-type" element={<BodyTypeShop />} />
        <Route path="concierge" element={<Concierge />} />
        <Route path="fit-guide" element={<FitGuide />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="bag" element={<Bag />} />
        <Route path="profiles" element={<Profiles />} />
        <Route path="look-book" element={<LookBook />} />
        <Route path="match" element={<Match />} />
        <Route path="sign-in" element={<SignIn mode="sign-in" />} />
        <Route path="sign-up" element={<SignIn mode="sign-up" />} />
        <Route path="forgot-password" element={<ForgotPassword />} />
        <Route path="reset-password" element={<ResetPassword />} />
        <Route path="account" element={<Account />} />
        <Route path="my-items" element={<MyItems />} />
        <Route path="recently-viewed" element={<RecentlyViewedPage />} />
        <Route path="piece/:id" element={<Piece />} />
        <Route path="app" element={<GetApp />} />
        <Route path="stylists" element={<Stylists />} />
        <Route path="stylists/:id" element={<StylistProfile />} />
        <Route path="stylist" element={<StylistDashboard />} />
        <Route path="stylist/clients/:id" element={<StylistClient />} />
        <Route path="owner/stylists" element={<OwnerStylists />} />
        <Route path="owner/orders" element={<OwnerOrders />} />
        <Route path="owner/emails" element={<OwnerEmails />} />
        <Route path="orders/new" element={<OrderRequest />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetail />} />
        <Route path="email/confirm" element={<EmailLink mode="confirm" />} />
        <Route path="email/unsubscribe" element={<EmailLink mode="unsubscribe" />} />
        <Route path="about" element={<About />} />
        <Route path="help" element={<Help />} />
        <Route path="contact" element={<Contact />} />
        <Route path="delivery-returns" element={<DeliveryReturns />} />
        <Route path="accessibility" element={<Accessibility />} />
        <Route path="privacy" element={<Legal page="privacy" />} />
        <Route path="terms" element={<Legal page="terms" />} />
        <Route path="disclosures" element={<Legal page="disclosures" />} />
        <Route path="admin" element={<Admin />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
