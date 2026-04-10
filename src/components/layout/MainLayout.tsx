import { AuthHeader } from "./AuthHeader";
import { LayoutBody } from "./LayoutBody";
import { RightSidebar } from "./RightSidebar";
import { GlobalMusicPlayer } from "@/components/player/GlobalMusicPlayer";
import { GlobalVideoPlayer } from "@/components/player/GlobalVideoPlayer";
import { FullscreenPlayerOverlay } from "../player/FullscreenPlayerOverlay";
import { LayoutProvider } from "@/contexts/LayoutContext";
import { ActiveMediaProvider } from "@/contexts/ActiveMediaContext";
import { MusicPlayerProvider } from "@/contexts/MusicPlayerContext";
import { VideoPlayerProvider } from "@/contexts/VideoPlayerContext";
import { PlayerUIProvider } from "@/contexts/PlayerUIContext";

interface MainLayoutProps {
  children: React.ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <LayoutProvider>
      <ActiveMediaProvider>
        <MusicPlayerProvider>
          <VideoPlayerProvider>
            <PlayerUIProvider>
      <div className="min-h-screen bg-ap-bg-base text-ap-text-primary">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[980px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_20%_30%,rgba(48,179,168,0.24),transparent_55%),radial-gradient(circle_at_70%_10%,rgba(255,0,97,0.2),transparent_55%)] blur-2xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-10%,rgba(255,255,255,0.08),transparent_60%)]" />
        <div className="absolute inset-0 opacity-[0.08] bg-[linear-gradient(to_right,rgba(255,255,255,0.35)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.35)_1px,transparent_1px)] bg-[size:56px_56px]" />
      </div>

      <AuthHeader />

      <LayoutBody rightSidebar={<RightSidebar />}>
        {children}
      </LayoutBody>

      <GlobalMusicPlayer />
      <GlobalVideoPlayer />
      <FullscreenPlayerOverlay />
    </div>
            </PlayerUIProvider>
          </VideoPlayerProvider>
        </MusicPlayerProvider>
      </ActiveMediaProvider>
    </LayoutProvider>
  );
}
