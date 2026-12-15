import Box from "@mui/material/Box";
import ReactMarkdown from "react-markdown";

const REPORT_COLORS = {
  background: "#080D18",
  border: "#233047",
  primary: "#F1F5F9",
  secondary: "#CBD5E1",
  accent: "#38BDF8",
};

function normalizeMarkdown(content) {
  let markdown = content.trim();
  const fencedReport = markdown.match(
    /^```(?:markdown|md)?\s*\n([\s\S]*?)\n```$/i
  );

  if (fencedReport) {
    markdown = fencedReport[1];
  }

  return markdown.replace(/^(#{1,6})(?=\S)/gm, "$1 ");
}

export default function FormattedReport({ content }) {
  return (
    <Box
      sx={{
        color: REPORT_COLORS.secondary,
        lineHeight: 1.75,
        overflowWrap: "anywhere",
        "& > :first-of-type": { mt: 0 },
        "& h1, & h2, & h3, & h4, & h5, & h6": {
          color: REPORT_COLORS.accent,
          fontWeight: 700,
          lineHeight: 1.35,
          mt: 3,
          mb: 1,
        },
        "& h1": { fontSize: "1.5rem", mt: 0 },
        "& h2": {
          fontSize: "1.25rem",
          borderBottom: `1px solid ${REPORT_COLORS.border}`,
          pb: 0.75,
        },
        "& h3": { fontSize: "1.1rem" },
        "& p": { color: REPORT_COLORS.secondary, my: 1.25 },
        "& ul, & ol": { pl: 3, my: 1.25 },
        "& li": { color: REPORT_COLORS.secondary, mb: 0.5 },
        "& li::marker": { color: REPORT_COLORS.accent },
        "& strong": { color: REPORT_COLORS.primary, fontWeight: 700 },
        "& em": { color: REPORT_COLORS.primary },
        "& hr": { border: 0, borderTop: `1px solid ${REPORT_COLORS.border}`, my: 2.5 },
        "& blockquote": {
          borderLeft: `3px solid ${REPORT_COLORS.accent}`,
          bgcolor: "#0D1728",
          color: REPORT_COLORS.secondary,
          m: 0,
          my: 2,
          px: 2,
          py: 0.5,
        },
        "& pre": {
          bgcolor: REPORT_COLORS.background,
          border: `1px solid ${REPORT_COLORS.border}`,
          borderRadius: 1,
          overflowX: "auto",
          p: 2,
        },
        "& code": {
          bgcolor: REPORT_COLORS.background,
          borderRadius: 0.5,
          color: REPORT_COLORS.primary,
          px: 0.5,
        },
        "& pre code": { p: 0 },
        "& table": {
          borderCollapse: "collapse",
          my: 2,
          width: "100%",
        },
        "& th, & td": {
          border: `1px solid ${REPORT_COLORS.border}`,
          p: 1,
          textAlign: "left",
        },
        "& th": { bgcolor: "#17243A", color: REPORT_COLORS.primary },
      }}
    >
      <ReactMarkdown>
        {content ? normalizeMarkdown(content) : "No report content available."}
      </ReactMarkdown>
    </Box>
  );
}
