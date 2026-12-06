import { ExperienceBlock } from "@/components/day/experiences";
import { GalleryBlock } from "@/components/day/gallery-block";
import { ImageBlock } from "@/components/day/image-block";
import { LinkBlock } from "@/components/day/link-block";
import { MessageBlock } from "@/components/day/message-block";
import { VideoBlock } from "@/components/day/video-block";
import { FinaleBlock } from "@/components/day/finale-block";
import type { DayContent } from "@/lib/types";

export function ContentBlocks({ contents }: { contents: DayContent[] }) {
  return (
    <div className="space-y-7 sm:space-y-9">
      {contents.map((content) => {
        switch (content.kind) {
          case "message":
            return <MessageBlock key={content.id} content={content} />;
          case "image":
            return <ImageBlock key={content.id} content={content} />;
          case "gallery":
            return <GalleryBlock key={content.id} content={content} />;
          case "video":
            return <VideoBlock key={content.id} content={content} />;
          case "link":
            return <LinkBlock key={content.id} content={content} />;
          case "experience":
            return <ExperienceBlock key={content.id} content={content} />;
          case "finale":
            return <FinaleBlock key={content.id} content={content} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
