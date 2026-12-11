
import * as cheerio from "cheerio";
import { writeFile } from "node:fs/promises";

const articleUrl =
    "https://eninrac.com/horizon/new-energies-and-sustainability/indias-wind-energy-development-landscape-2026-trends-insights-pathways";

async function inspectArticle() {

    const response = await fetch(articleUrl);

    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const title = $("h1").first().text().trim();

    const article = $(".article-content.content");

    if (!article.length) {
        throw new Error("Article content container not found");
    }

    article.find("script, style, form, iframe").remove();

    const elements = [];

    article.find("h1, h2, h3, h4, h5, h6, p, li").each((i, element) => {

        const tag = element.tagName.toLowerCase();
        const text = $(element).text().trim();

        if (!text) return;

        let type;

        if (tag.startsWith("h")) {
            type = "heading";
        } else if (tag === "p") {
            type = "paragraph";
        } else if (tag === "li") {
            type = "list";
        }

        elements.push({
            type: type,
            text: text
        });

    });

    await writeFile(
        "documents/wind-energy-2026-structured.json",
        JSON.stringify({
            title: title,
            url: articleUrl,
            elements: elements
        }, null, 2),
        "utf8"
    );

    console.log("ARTICLE TITLE:", title);
    console.log("TOTAL ELEMENTS:", elements.length);
    console.log("FIRST 5 ELEMENTS:");
    console.log(elements.slice(0, 5));
    console.log("Structured article saved successfully!");

}

inspectArticle().catch(console.error);
