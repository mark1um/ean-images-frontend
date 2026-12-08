import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { blogPosts, getArticleSchema, getBlogPost, getBlogPostUrl, getFaqSchema, getRelatedPosts } from '@/lib/blog-posts';
import { absoluteUrl, siteName } from '@/lib/site';

type BlogPostPageProps = {
  params: {
    slug: string;
  };
};

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: BlogPostPageProps): Metadata {
  const post = getBlogPost(params.slug);

  if (!post) {
    return {};
  }

  const url = getBlogPostUrl(post.slug);

  return {
    title: post.title,
    description: post.description,
    keywords: post.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      type: 'article',
      url,
      title: post.title,
      description: post.description,
      siteName,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [siteName],
      locale: 'pt_BR',
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
    },
  };
}

// Links internos no texto dos posts: [texto](/caminho). Só aceita caminhos do
// próprio site, para o conteúdo não virar porta de link externo.
const INLINE_LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

function renderInlineLinks(text: string) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_LINK)) {
    const start = match.index ?? 0;
    if (start > last) parts.push(text.slice(last, start));
    parts.push(
      <Link key={start} href={match[2]} className="font-medium text-acao underline underline-offset-2 hover:no-underline">
        {match[1]}
      </Link>
    );
    last = start + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export default function BlogPostPage({ params }: BlogPostPageProps) {
  const post = getBlogPost(params.slug);

  if (!post) {
    notFound();
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Início',
        item: absoluteUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Blog',
        item: absoluteUrl('/blog'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: getBlogPostUrl(post.slug),
      },
    ],
  };
  const faqSchema = getFaqSchema(post);
  const cta = post.cta ?? {
    title: 'Procure imagens por EAN',
    text: 'Cole um EAN ou envie uma planilha para verificar a disponibilidade de imagens de produtos.',
    href: '/',
    label: 'Buscar imagens agora',
  };
  const relatedPosts = getRelatedPosts(post);

  return (
    <div className="min-h-screen bg-fundo">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getArticleSchema(post)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}

      <article className="max-w-3xl mx-auto px-4 py-16 md:py-20">
        <Link href="/blog" className="text-sm font-semibold text-acao hover:text-acao">
          Blog
        </Link>
        <div className="mt-6">
          <span className="inline-block px-3 py-1 bg-acao-suave text-acao rounded-full text-xs font-semibold mb-4">
            {post.tag}
          </span>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-tinta">
            {post.title}
          </h1>
          <p className="mt-5 text-lg text-tinta-2 leading-relaxed">{post.description}</p>
          <p className="mt-4 text-sm text-tinta-3">
            Publicado em {new Date(`${post.publishedAt}T00:00:00`).toLocaleDateString('pt-BR')} · {post.readTime}
          </p>
        </div>

        <div className="mt-12 space-y-10">
          {post.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-2xl font-bold text-tinta mb-4">{section.heading}</h2>
              <div className="space-y-4">
                {section.body.map((block, index) =>
                  typeof block === 'string' ? (
                    <p key={block} className="text-tinta-2 leading-relaxed">
                      {renderInlineLinks(block)}
                    </p>
                  ) : (
                    <figure key={`code-${index}`} className="rounded-lg border border-linha-forte bg-superficie">
                      {block.label && (
                        <figcaption className="border-b border-linha-forte px-4 py-2 text-xs font-semibold uppercase tracking-wide text-tinta-3">
                          {block.label}
                        </figcaption>
                      )}
                      <pre className="overflow-x-auto p-4 text-sm leading-relaxed text-acao">
                        <code>{block.code}</code>
                      </pre>
                    </figure>
                  )
                )}
              </div>
            </section>
          ))}
        </div>

        {post.faqs?.length && (
          <section className="mt-12 border-t border-linha pt-8">
            <h2 className="text-2xl font-bold text-tinta mb-6">Perguntas frequentes</h2>
            <div className="space-y-5">
              {post.faqs.map((faq) => (
                <div key={faq.question}>
                  <h3 className="text-lg font-semibold text-tinta">{faq.question}</h3>
                  <p className="mt-2 text-tinta-2 leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {relatedPosts.length > 0 && (
          <section className="mt-12 border-t border-linha pt-8">
            <h2 className="text-2xl font-bold text-tinta mb-6">Continue lendo</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {relatedPosts.map((relatedPost) => (
                <Link
                  key={relatedPost.slug}
                  href={`/blog/${relatedPost.slug}`}
                  className="block rounded-lg border border-linha-forte bg-superficie p-5 transition-colors hover:border-acao"
                >
                  <span className="text-xs font-semibold uppercase tracking-wide text-acao">
                    {relatedPost.tag}
                  </span>
                  <h3 className="mt-2 font-semibold text-tinta">{relatedPost.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-tinta-3">{relatedPost.description}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mt-12 border-t border-linha pt-8">
          <h2 className="text-2xl font-bold text-tinta mb-3">{cta.title}</h2>
          <p className="text-tinta-2 mb-6">{cta.text}</p>
          <Link href={cta.href} className="btn-primary inline-block">
            {cta.label}
          </Link>
        </section>
      </article>
    </div>
  );
}
