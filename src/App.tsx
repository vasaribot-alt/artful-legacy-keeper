import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { RoutePageHead } from "@/components/PublicPageHead";
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { Capacitor } from "@capacitor/core";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index";
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));
const TrackedLinkRedirect = lazy(() => import("./pages/TrackedLinkRedirect"));

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const ArtworkDetail = lazy(() => import("./pages/ArtworkDetail"));
const ArtworkView = lazy(() => import("./pages/ArtworkView"));
const ArtistProfile = lazy(() => import("./pages/ArtistProfile"));
const ArtistProfileView = lazy(() => import("./pages/ArtistProfileView"));
const ArtistCvView = lazy(() => import("./pages/ArtistCvView"));
const CvEdit = lazy(() => import("./pages/CvEdit"));
const ArtworksGalleryView = lazy(() => import("./pages/ArtworksGalleryView"));
const Exhibitions = lazy(() => import("./pages/Exhibitions"));
const ExhibitionsView = lazy(() => import("./pages/ExhibitionsView"));
const Provenance = lazy(() => import("./pages/Provenance"));
const Series = lazy(() => import("./pages/Series"));
const Portfolios = lazy(() => import("./pages/Portfolios"));
const PortfolioDetail = lazy(() => import("./pages/PortfolioDetail"));
const PortfolioShared = lazy(() => import("./pages/PortfolioShared"));
const Catalogues = lazy(() => import("./pages/Catalogues"));
const Sketchbooks = lazy(() => import("./pages/Sketchbooks"));
const ArchivalDocuments = lazy(() => import("./pages/ArchivalDocuments"));
const PublicDocumentArchive = lazy(() => import("./pages/PublicDocumentArchive"));
const FoundingArtists = lazy(() => import("./pages/FoundingArtists"));
const PublicArtistProfile = lazy(() => import("./pages/PublicArtistProfile"));
const FoundationDashboard = lazy(() => import("./pages/FoundationDashboard"));
const FoundationPitch = lazy(() => import("./pages/FoundationPitch"));
const Donors = lazy(() => import("./pages/Donors"));
const GalleryOutreach = lazy(() => import("./pages/GalleryOutreach"));
const GalleryWorkspace = lazy(() => import("./pages/GalleryWorkspace"));
const InstitutionWorkspace = lazy(() => import("./pages/InstitutionWorkspace"));
const InstitutionArtistView = lazy(() => import("./pages/InstitutionArtistView"));
const FoundationDocuments = lazy(() => import("./pages/FoundationDocuments"));
const SharedDocument = lazy(() => import("./pages/SharedDocument"));
const RegistrarDashboard = lazy(() => import("./pages/RegistrarDashboard"));
const RegistrarClientView = lazy(() => import("./pages/RegistrarClientView"));
const Inventory = lazy(() => import("./pages/Inventory"));
const Files = lazy(() => import("./pages/Files"));
const Correspondence = lazy(() => import("./pages/Correspondence"));
const ArtistResearch = lazy(() => import("./pages/ArtistResearch"));

const StorageTiers = lazy(() => import("./pages/StorageTiers"));
const MyGifts = lazy(() => import("./pages/MyGifts"));
const Donate = lazy(() => import("./pages/Donate"));
const Support = lazy(() => import("./pages/Support"));
const InvitationDownloads = lazy(() => import("./pages/InvitationDownloads"));
const PartnerJoin = lazy(() => import("./pages/PartnerJoin"));
const AcademyJoin = lazy(() => import("./pages/AcademyJoin"));
const PartnerDashboard = lazy(() => import("./pages/PartnerDashboard"));
const FoundationPartners = lazy(() => import("./pages/FoundationPartners"));
const FoundationLinkedIn = lazy(() => import("./pages/FoundationLinkedIn"));
const DonateThanks = lazy(() => import("./pages/DonateThanks"));
const CollectorAccess = lazy(() => import("./pages/CollectorAccess"));
const Capture = lazy(() => import("./pages/Capture"));
const CrSubmit = lazy(() => import("./pages/CrSubmit"));
const CrStatus = lazy(() => import("./pages/CrStatus"));
const CrDirectory = lazy(() => import("./pages/CrDirectory"));
const CrArtistProfile = lazy(() => import("./pages/CrArtistProfile"));
const CrProfileEditor = lazy(() => import("./pages/CrProfileEditor"));
const InviteFriends = lazy(() => import("./pages/InviteFriends"));
const FoundingSupporter = lazy(() => import("./pages/FoundingSupporter"));
const AllianceCurators = lazy(() => import("./pages/AllianceCurators"));
const FoundingSupporterAdmin = lazy(() => import("./pages/FoundingSupporterAdmin"));
const ApplyForInvitation = lazy(() => import("./pages/ApplyForInvitation"));
const InvitationRequests = lazy(() => import("./pages/InvitationRequests"));
const FundraisingDashboard = lazy(() => import("./pages/FundraisingDashboard"));
const AllianceAdmin = lazy(() => import("./pages/AllianceAdmin"));
const AllianceOutreach = lazy(() => import("./pages/AllianceOutreach"));
const EmailLog = lazy(() => import("./pages/EmailLog"));
const RegistrarsDirectory = lazy(() => import("./pages/RegistrarsDirectory"));
const RegistrarProfile = lazy(() => import("./pages/RegistrarProfile"));
const RegistrarPresentation = lazy(() => import("./pages/RegistrarPresentation"));
const RegistrarApply = lazy(() => import("./pages/RegistrarApply"));
const FoundationRegistrars = lazy(() => import("./pages/FoundationRegistrars"));
const OrphanArtworks = lazy(() => import("./pages/OrphanArtworks"));
const FoundationEstates = lazy(() => import("./pages/FoundationEstates"));
const About = lazy(() => import("./pages/About"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Contact = lazy(() => import("./pages/Contact"));
const WhyGarfMatters = lazy(() => import("./pages/WhyGarfMatters"));
const Terms = lazy(() => import("./pages/Terms"));
const StatementOfSupport = lazy(() => import("./pages/StatementOfSupport"));
const StatementSignatories = lazy(() => import("./pages/StatementSignatories"));
const Tutorials = lazy(() => import("./pages/Tutorials"));
const News = lazy(() => import("./pages/News"));
const MyWebsite = lazy(() => import("./pages/MyWebsite"));
const ArtistSite = lazy(() => import("./pages/ArtistSite"));
import { CustomDomainSite } from "./components/CustomDomainSite";
import TranslationNotice from "./components/TranslationNotice";

const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const Router = Capacitor.isNativePlatform() ? HashRouter : BrowserRouter;

const App = () => (
  <HelmetProvider>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <Router>
        <RoutePageHead />
        <CustomDomainSite />
        <TranslationNotice />
        <Suspense fallback={<div className="min-h-screen" />}>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/about" element={<About />} />
          <Route path="/GARF_Governance_Overview.pdf" element={<Navigate to="/about#governance" replace />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/contact" element={<Contact />} />
<Route path="/why-garf-matters" element={<WhyGarfMatters />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/statement-of-support" element={<StatementOfSupport />} />
          <Route path="/tutorials" element={<Tutorials />} />
          <Route path="/news" element={<News />} />
          <Route path="/r/:code" element={<TrackedLinkRedirect />} />
          <Route path="/unsubscribe" element={<Unsubscribe />} />


          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<ArtistProfile />} />
          <Route path="/profile/view" element={<ArtistProfileView />} />
          <Route path="/profile/cv/view" element={<ArtistCvView />} />
          <Route path="/cv" element={<CvEdit />} />
          <Route path="/dashboard/view" element={<ArtworksGalleryView />} />
          <Route path="/artwork/:id" element={<ArtworkDetail />} />
          <Route path="/artwork/:id/view" element={<ArtworkView />} />
          <Route path="/exhibitions" element={<Exhibitions />} />
          <Route path="/exhibitions/view" element={<ExhibitionsView />} />
          <Route path="/provenance" element={<Provenance />} />
          <Route path="/catalogues" element={<Catalogues />} />
          <Route path="/sketchbooks" element={<Sketchbooks />} />
          <Route path="/archival-documents" element={<ArchivalDocuments />} />
          <Route path="/artist/:id/documents" element={<PublicDocumentArchive />} />
          <Route path="/series" element={<Series />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/files" element={<Files />} />
          <Route path="/correspondence" element={<Correspondence />} />
          <Route path="/research" element={<ArtistResearch />} />

          <Route path="/storage-tiers" element={<StorageTiers />} />
          <Route path="/my-gifts" element={<MyGifts />} />
          <Route path="/portfolios" element={<Portfolios />} />
          <Route path="/portfolio/:id" element={<PortfolioDetail />} />
          <Route path="/portfolio/shared/:token" element={<PortfolioShared />} />
          <Route path="/founding-artists" element={<FoundingArtists />} />
          <Route path="/artist/:id" element={<PublicArtistProfile />} />
          <Route path="/my-website" element={<MyWebsite />} />
          <Route path="/site/:slug" element={<ArtistSite />} />
          <Route path="/site/:slug/:page" element={<ArtistSite />} />
          <Route path="/foundation" element={<FoundationPitch />} />
          <Route path="/foundation/admin" element={<FoundationDashboard />} />
          <Route path="/foundation/documents" element={<FoundationDocuments />} />
          <Route path="/foundation/linkedin" element={<FoundationLinkedIn />} />
          <Route path="/shared-document/:token" element={<SharedDocument />} />
          <Route path="/donors" element={<Donors />} />
          <Route path="/foundation/gallery-outreach" element={<GalleryOutreach />} />
          <Route path="/gallery/*" element={<GalleryWorkspace />} />
          <Route path="/institution/artist/:artistId" element={<InstitutionArtistView />} />
          <Route path="/institution/*" element={<InstitutionWorkspace />} />
          <Route path="/founding-supporter" element={<FoundingSupporter />} />
          <Route path="/alliance/curators" element={<AllianceCurators />} />
          <Route path="/alliance/curator" element={<AllianceCurators />} />
          <Route path="/foundation/founding-supporters" element={<FoundingSupporterAdmin />} />
          <Route path="/apply-for-invitation" element={<ApplyForInvitation />} />
          <Route path="/foundation/invitation-requests" element={<InvitationRequests />} />
          <Route path="/foundation/fundraising" element={<FundraisingDashboard />} />
          <Route path="/foundation/alliance" element={<AllianceAdmin />} />
          <Route path="/foundation/alliance-outreach" element={<AllianceOutreach />} />
          <Route path="/foundation/email-log" element={<EmailLog />} />
          <Route path="/foundation/statement-signatories" element={<StatementSignatories />} />
          <Route path="/registrar" element={<RegistrarDashboard />} />
          <Route path="/registrar/client/:ownerId/*" element={<RegistrarClientView />} />
          <Route path="/donate" element={<Donate />} />
          <Route path="/support" element={<Support />} />
          <Route path="/invitation" element={<InvitationDownloads />} />
          <Route path="/donate/thanks" element={<DonateThanks />} />
          <Route path="/collector-access" element={<CollectorAccess />} />
          <Route path="/capture" element={<Capture />} />
          <Route path="/cr/submit/:artistId" element={<CrSubmit />} />
          <Route path="/cr/status/:token" element={<CrStatus />} />
          <Route path="/cr" element={<CrDirectory />} />
          <Route path="/cr/artist/:gar" element={<CrArtistProfile />} />
          <Route path="/cr/profile" element={<CrProfileEditor />} />
          <Route path="/registrars" element={<RegistrarsDirectory />} />
          <Route path="/registrars/:userId" element={<RegistrarProfile />} />
          <Route path="/registrar/apply" element={<RegistrarApply />} />
          <Route path="/registrar/presentation" element={<RegistrarPresentation />} />
          <Route path="/foundation/registrars" element={<FoundationRegistrars />} />
          <Route path="/foundation/orphan-artworks" element={<OrphanArtworks />} />
          <Route path="/foundation/estates" element={<FoundationEstates />} />
          <Route path="/invite-friends" element={<InviteFriends />} />
          <Route path="/join/:slug" element={<PartnerJoin />} />
          <Route path="/academy/:code" element={<AcademyJoin />} />
          <Route path="/partners/:slug" element={<PartnerDashboard />} />
          <Route path="/foundation/partners" element={<FoundationPartners />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </Router>
    </TooltipProvider>
  </QueryClientProvider>
  </HelmetProvider>
);

export default App;
