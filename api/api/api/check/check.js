 
module.exports = (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Please use POST."
    });
  }

  const { url } = req.body || {};

  if (typeof url !== "string" || !url.trim()) {
    return res.status(400).json({
      error: "Please enter a link."
    });
  }

  let parsed;

  try {
    parsed = new URL(url.trim());
  } catch {
    return res.status(400).json({
      error: "That link is not valid."
    });
  }

  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    return res.status(400).json({
      error: "Only web links are supported."
    });
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

  const platforms = [
    { name: "TikTok", domains: ["tiktok.com"] },
    { name: "YouTube", domains: ["youtube.com", "youtu.be"] },
    { name: "Instagram", domains: ["instagram.com"] },
    { name: "Facebook", domains: ["facebook.com", "fb.watch"] }
  ];

  const match = platforms.find(platform =>
    platform.domains.some(domain =>
      host === domain || host.endsWith("." + domain)
    )
  );

  const isDirectVideo =
    /\.(mp4|webm|mov|m4v)$/i.test(parsed.pathname);

  return res.status(200).json({
    valid: true,
    platform: match ? match.name : isDirectVideo ? "Direct video" : "Unknown",
    supported: Boolean(match || isDirectVideo),
    message: match || isDirectVideo
      ? "Link recognized. This checker does not download the video."
      : "Link format is valid, but the platform is not recognized."
  });
};
