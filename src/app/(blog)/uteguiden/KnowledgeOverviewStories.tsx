import 'server-only'

import Image from 'next/image'
import Link from 'next/link'
import { cn } from 'cn'
import {
  knowledgeArticleList,
  knowledgeArticles,
  getEditorialKnowledgeArticles,
  type KnowledgeArticle
} from '@/lib/knowledge/knowledgeArticles'
import styles from './knowledgeOverview.module.css'
import { knowledgeCardDescription } from '@/lib/knowledge/knowledgeCardDescriptions'
import { KnowledgeArticlePagination } from './KnowledgeArticlePagination'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { ImageHoverZoom } from '@/components/ImageHoverZoom'

type OverviewArticle = KnowledgeArticle

const overviewArticles = getEditorialKnowledgeArticles(knowledgeArticleList)

const publicationMonthFormatter = new Intl.DateTimeFormat('nb-NO', {
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Oslo'
})

function ArticlePublicationMonth({ article }: { article: OverviewArticle }) {
  const dateTime = article.publishedAt ?? article.publishedMonth
  if (!dateTime) return null

  const date = article.publishedAt ?? `${article.publishedMonth}-01T12:00:00Z`
  const month = publicationMonthFormatter.format(new Date(date))
  const label = month.charAt(0).toLocaleUpperCase('nb-NO') + month.slice(1)

  return <time dateTime={dateTime}>{label}</time>
}

export function ArticleImage({
  article,
  cover = false,
  thumbnail = false,
  featured = false
}: {
  article: OverviewArticle
  cover?: boolean
  thumbnail?: boolean
  featured?: boolean
}) {
  const image = article.cardImage
  return (
    <ImageHoverZoom>
      <Image
        {...image}
        alt={image.alt}
        className={thumbnail ? styles.recommendedImage : cover ? 'block h-auto w-full' : styles.cardImage}
        loading={featured ? 'eager' : undefined}
        fetchPriority={featured ? 'high' : undefined}
        sizes={thumbnail ? '(max-width: 639px) 72px, 96px'
          : featured ? '(max-width: 639px) calc(100vw - 2rem), (max-width: 1023px) calc(100vw - 3rem), (max-width: 1264px) calc(50vw - 2.375rem), 594px'
          : cover
          ? '(max-width: 767px) calc(100vw - 2rem), (max-width: 1023px) calc(50vw - 2.25rem), (max-width: 1264px) calc(33.33vw - 2rem), 389px'
          : '(max-width: 639px) calc(100vw - 72px), (max-width: 1023px) calc(50vw - 64px), 350px'}
      />
    </ImageHoverZoom>
  )
}

export function KnowledgeFeaturedStories() {
  const main = knowledgeArticles.christmasGift
  const recommended = [
    knowledgeArticles.cloudweave,
    knowledgeArticles.baseLayer,
    knowledgeArticles.ykk
  ]
  return (
    <div className={styles.featuredGrid}>
      <KnowledgeArticleCard article={main} featured />
      <aside
        className={styles.recommended}
        aria-labelledby='anbefalt-lesning'
      >
        <h3 id='anbefalt-lesning'>Anbefalt lesning</h3>
        {recommended.map(article => (
          <RecommendedArticleCard key={article.slug} article={article} />
        ))}
      </aside>
    </div>
  )
}

function RecommendedArticleCard({ article }: { article: OverviewArticle }) {
  return (
    <article className={styles.recommendedStory}>
      <Link prefetch={false} href={article.path} className={styles.recommendedCard}>
        <ArticleImage article={article} thumbnail />
        <div className={styles.recommendedCopy}>
          <span className={styles.recommendedCategory}>{article.articleSection}</span>
          <h4>{article.title.replace(' – ', ': ')}</h4>
          <span className={styles.recommendedDate}>
            <ArticlePublicationMonth article={article} />
          </span>
        </div>
      </Link>
    </article>
  )
}

function KnowledgeArticleCard({
  article,
  headingLevel = 3,
  className,
  featured = false
}: {
  article: OverviewArticle
  headingLevel?: 3 | 4
  className?: string
  featured?: boolean
}) {
  return (
    <article className={cn(styles.articleCard, featured && styles.featuredCard, className)}>
      <Link
        prefetch={false}
        href={article.path}
        className="group flex h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b44701] focus-visible:ring-offset-4"
      >
        <Card className="relative flex w-full flex-col overflow-hidden border border-[#f0eee930] bg-[#012622] bg-(image:--overview-gradient) pt-0 text-[#f0eee9] transition-colors duration-200 group-hover:border-[#b44701] motion-reduce:transition-none">
          <ArticleImage article={article} cover featured={featured} />
          <CardHeader className="flex-1 pt-6 pb-4">
            <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
              <CardTitle role="heading" aria-level={headingLevel} className="min-w-0 flex-[1_1_12rem] text-xl leading-tight font-extrabold tracking-tight decoration-2 underline-offset-4 group-hover:underline">
                {article.title.replace(' – ', ': ')}
              </CardTitle>
              <Badge variant="secondary" className="shrink-0 border-[#f0eee920] bg-[#001a18] text-[#f0eee9] hover:bg-(image:--signature-copper)">
                {article.articleSection}
              </Badge>
            </div>
            <CardDescription className="font-medium text-[#f0eee9b3]">
              <ArticlePublicationMonth article={article} />
            </CardDescription>
            {featured && <p className={styles.featuredDescription}>{knowledgeCardDescription(article)}</p>}
          </CardHeader>
          <CardFooter className="border-[#f0eee920] bg-transparent">
            <span className={cn(buttonVariants(), 'w-full rounded-full bg-primary font-bold text-[#f0eee9] transition-colors group-hover:brightness-90 motion-reduce:transition-none')}>
              Les artikkelen
            </span>
          </CardFooter>
        </Card>
      </Link>
    </article>
  )
}

export function KnowledgeArticleGrid() {
  return (
    <KnowledgeArticlePagination>
      {overviewArticles.map(article => (
        <KnowledgeArticleCard key={article.slug} article={article} />
      ))}
    </KnowledgeArticlePagination>
  )
}
