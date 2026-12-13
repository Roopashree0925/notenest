import ReactMarkdown from 'react-markdown';

// react-markdown does not run raw HTML, and it blocks "javascript:" links.
const components = {
  a: ({ node, children, ...props }) => (
    <a {...props} target="_blank" rel="noopener noreferrer">{children}</a>
  ),
};

export default function MarkdownPreview({ content }) {
  if (!content.trim()) return <p className="muted">Nothing to preview yet.</p>;
  return <ReactMarkdown components={components}>{content}</ReactMarkdown>;
}
