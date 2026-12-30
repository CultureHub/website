import TextBlock from "@/components/Article/blocks/TextBlock";
import PullQuoteBlock from "@/components/Article/blocks/PullQuoteBlock";
import ImageBlock from "@/components/Article/blocks/ImageBlock";
import ImagePairBlock from "@/components/Article/blocks/ImagePairBlock";
import ImageTextBlock from "@/components/Article/blocks/ImageTextBlock";
import type { GetArticleBySlugQueryResult } from "@/sanity/types";

type Content = NonNullable<NonNullable<GetArticleBySlugQueryResult>["content"]>;

export default function ArticleBody({
  content,
}: {
  content: Content | null | undefined;
}) {
  if (!Array.isArray(content) || content.length === 0) return null;

  return (
    <div className="flex flex-col gap-16">
      {content.map((block) => {
        switch (block._type) {
          case "articleText":
            return <TextBlock key={block._key} block={block} />;
          case "articleHeading":
            return block.text?.trim() ? (
              <h2
                key={block._key}
                className="px-16 font-milling text-[32px] font-bold leading-tight tracking-[-0.03em] md:text-[48px]"
              >
                {block.text}
              </h2>
            ) : null;
          case "pullQuote":
            return <PullQuoteBlock key={block._key} block={block} />;
          case "articleImage":
            return <ImageBlock key={block._key} block={block} />;
          case "imagePair":
            return <ImagePairBlock key={block._key} block={block} />;
          case "imageText":
            return <ImageTextBlock key={block._key} block={block} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
