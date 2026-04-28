import { PrismaClient } from "@prisma/client";
import vm from "node:vm";

const SOURCE_URL = "https://shohid.info/?lang=en";
const SOURCE_ORIGIN = "https://shohid.info";

const prisma = new PrismaClient();

const defaultPlace = {
  location: "Bangladesh",
  latitude: 23.685,
  longitude: 90.3563
};

const placeCoordinates = [
  ["bagerhat", 22.6602, 89.7895],
  ["bandarban", 22.1953, 92.2184],
  ["barguna", 22.1592, 90.1256],
  ["barishal", 22.701, 90.3535],
  ["barisal", 22.701, 90.3535],
  ["bhola", 22.6859, 90.6482],
  ["bogura", 24.8465, 89.3773],
  ["bogra", 24.8465, 89.3773],
  ["brahmanbaria", 23.9571, 91.1116],
  ["chandpur", 23.2333, 90.6713],
  ["chapainawabganj", 24.5965, 88.2775],
  ["chapai nawabganj", 24.5965, 88.2775],
  ["chattogram", 22.3569, 91.7832],
  ["chittagong", 22.3569, 91.7832],
  ["chuadanga", 23.6402, 88.8418],
  ["comilla", 23.4607, 91.1809],
  ["cumilla", 23.4607, 91.1809],
  ["cox's bazar", 21.4272, 92.0058],
  ["coxs bazar", 21.4272, 92.0058],
  ["dhaka", 23.8103, 90.4125],
  ["dinajpur", 25.6279, 88.6332],
  ["faridpur", 23.607, 89.8429],
  ["feni", 23.0159, 91.3976],
  ["gaibandha", 25.3297, 89.543],
  ["gazipur", 23.9999, 90.4203],
  ["gopalganj", 23.0051, 89.8266],
  ["habiganj", 24.3745, 91.4155],
  ["jamalpur", 24.9375, 89.937],
  ["jashore", 23.1634, 89.2182],
  ["jessore", 23.1634, 89.2182],
  ["jhalokathi", 22.6406, 90.1987],
  ["jhenaidah", 23.5448, 89.1539],
  ["joypurhat", 25.0968, 89.0227],
  ["khagrachari", 23.1193, 91.9847],
  ["khulna", 22.8456, 89.5403],
  ["kishoreganj", 24.426, 90.9821],
  ["kurigram", 25.8072, 89.6295],
  ["kushtia", 23.9013, 89.1205],
  ["lakshmipur", 22.9447, 90.8282],
  ["lalmonirhat", 25.9162, 89.4459],
  ["madaripur", 23.1641, 90.1897],
  ["magura", 23.4855, 89.4198],
  ["manikganj", 23.8617, 90.0003],
  ["meherpur", 23.7622, 88.6318],
  ["moulvibazar", 24.4829, 91.7774],
  ["munshiganj", 23.5422, 90.5305],
  ["mymensingh", 24.7471, 90.4203],
  ["naogaon", 24.7936, 88.9318],
  ["narail", 23.1725, 89.5127],
  ["narayanganj", 23.6238, 90.5],
  ["narsingdi", 23.9322, 90.7154],
  ["natore", 24.4102, 89.0076],
  ["netrokona", 24.8835, 90.7289],
  ["nilphamari", 25.9318, 88.856],
  ["noakhali", 22.8246, 91.1017],
  ["pabna", 24.0064, 89.2372],
  ["panchagarh", 26.3411, 88.5542],
  ["patuakhali", 22.3596, 90.3299],
  ["pirojpur", 22.5841, 89.972],
  ["rajbari", 23.7574, 89.644],
  ["rajshahi", 24.3745, 88.6042],
  ["rangamati", 22.7324, 92.2985],
  ["rangpur", 25.7439, 89.2752],
  ["satkhira", 22.7185, 89.0705],
  ["shariatpur", 23.2423, 90.4348],
  ["sherpur", 25.0205, 90.0153],
  ["sirajganj", 24.4534, 89.7007],
  ["sunamganj", 25.0658, 91.395],
  ["sylhet", 24.8949, 91.8687],
  ["tangail", 24.2513, 89.9167],
  ["thakurgaon", 26.0337, 88.4617]
];

const cityCoordinates = [
  ["uttara", 23.8759, 90.3795],
  ["mirpur", 23.8223, 90.3654],
  ["jatrabari", 23.7104, 90.4349],
  ["sayedabad", 23.7104, 90.4349],
  ["savar", 23.8583, 90.2667],
  ["ashulia", 23.8978, 90.3217],
  ["keraniganj", 23.6981, 90.3369],
  ["dhanmondi", 23.7461, 90.3742],
  ["mohammadpur", 23.7658, 90.3589],
  ["farmgate", 23.7579, 90.3895],
  ["gulshan", 23.7925, 90.4078],
  ["badda", 23.7806, 90.4257],
  ["rampura", 23.7625, 90.4217],
  ["motijheel", 23.733, 90.4172],
  ["shanir akhra", 23.6992, 90.4573],
  ["sholoshahar", 22.3667, 91.8214],
  ["begum rokeya university", 25.7156, 89.2601],
  ["mist", 23.8377, 90.3578],
  ["military institute of science and technology", 23.8377, 90.3578]
];

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      "user-agent": "july-martyrs-map-seed/1.0"
    }
  });

  if (!response.ok) {
    throw new Error(`Unable to fetch ${url}: ${response.status} ${response.statusText}`);
  }

  return response.text();
}

async function loadShohidDataset() {
  const html = await fetchText(SOURCE_URL);
  const scriptPaths = [...html.matchAll(/<script[^>]+src="([^"]+)"[^>]*>/g)]
    .map((match) => match[1])
    .filter((src) => src.includes("/_next/static/chunks/"));

  for (const scriptPath of scriptPaths) {
    const url = new URL(scriptPath, SOURCE_ORIGIN).toString();
    const script = await fetchText(url);
    const data = extractMartyrArray(script);

    if (data) {
      return data;
    }
  }

  throw new Error("Could not find the embedded shohid.info martyr dataset.");
}

function extractMartyrArray(source) {
  let cursor = 0;

  while (cursor < source.length) {
    const parseIndex = source.indexOf("JSON.parse(", cursor);
    if (parseIndex === -1) return null;

    const literalStart = parseIndex + "JSON.parse(".length;
    const quote = source[literalStart];
    if (quote !== "'" && quote !== '"') {
      cursor = literalStart + 1;
      continue;
    }

    const literalEnd = findStringLiteralEnd(source, literalStart, quote);
    if (literalEnd === -1) {
      cursor = literalStart + 1;
      continue;
    }

    const literal = source.slice(literalStart, literalEnd + 1);

    try {
      const parsed = vm.runInNewContext(`JSON.parse(${literal})`, { JSON });
      if (Array.isArray(parsed) && parsed.some((item) => item?.slug === "abu-sayed")) {
        return parsed;
      }
    } catch {
      // Keep scanning; the bundle can contain unrelated JSON.parse calls.
    }

    cursor = literalEnd + 1;
  }

  return null;
}

function findStringLiteralEnd(source, start, quote) {
  for (let index = start + 1; index < source.length; index += 1) {
    if (source[index] === "\\") {
      index += 1;
      continue;
    }

    if (source[index] === quote) {
      return index;
    }
  }

  return -1;
}

function parseBangladeshDate(value) {
  const [day, month, year] = value.split("/").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function textOrEmpty(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9\s']/g, " ").replace(/\s+/g, " ").trim();
}

function chooseLocation(record) {
  const en = record.en ?? {};
  const candidates = [
    textOrEmpty(en.educationOrWork),
    textOrEmpty(en.bornAddress),
    textOrEmpty(record.bn?.educationOrWork),
    textOrEmpty(record.bn?.bornAddress)
  ].filter(Boolean);

  const location = candidates[0] || defaultPlace.location;
  const searchable = normalize(candidates.join(" "));
  const match = [...cityCoordinates, ...placeCoordinates].find(([place]) => searchable.includes(place));

  if (!match) {
    return { location, ...defaultPlace };
  }

  return {
    location,
    latitude: match[1],
    longitude: match[2]
  };
}

function buildDescription(record) {
  const en = record.en ?? {};
  const parts = [];
  const bornAddress = textOrEmpty(en.bornAddress);
  const educationOrWork = textOrEmpty(en.educationOrWork);
  const biography = textOrEmpty(en.biography);
  const fallbackInfo = textOrEmpty(en.fallbackInfo);
  const deathShort = textOrEmpty(en.howToDeath?.short);
  const deathLong = textOrEmpty(en.howToDeath?.long);

  if (record.age) parts.push(`Age: ${record.age}.`);
  if (record.profession) parts.push(`Profession: ${formatProfession(record.profession)}.`);
  if (bornAddress) parts.push(`Home: ${bornAddress}.`);
  if (educationOrWork) parts.push(`Education/work: ${educationOrWork}.`);
  if (biography) parts.push(biography);
  if (fallbackInfo) parts.push(fallbackInfo);
  if (deathShort) parts.push(deathShort);
  if (deathLong) parts.push(deathLong);

  return parts.join("\n\n") || "Listed by shohid.info as a martyr of the Bangladesh July movement.";
}

function formatProfession(value) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function toMartyrInput(record, index) {
  const place = chooseLocation(record);

  return {
    name: textOrEmpty(record.en?.name) || textOrEmpty(record.bn?.name) || record.slug,
    image: record.isPictureNotFound ? `${SOURCE_ORIGIN}/shohid/unknown-dead-body.jpg` : `${SOURCE_ORIGIN}/shohid/${record.slug}.jpg`,
    location: place.location,
    latitude: place.latitude,
    longitude: place.longitude,
    date: parseBangladeshDate(record.diedDate),
    description: buildDescription(record),
    sourceKey: `${index + 1}:${record.slug}`,
    sourceSlug: record.slug,
    sourceUrl: `${SOURCE_ORIGIN}/?lang=en`
  };
}

function martyrKey(data) {
  return `${data.name.toLowerCase()}|${data.date.toISOString()}`;
}

async function runLimited(items, limit, task) {
  const results = [];

  for (let index = 0; index < items.length; index += limit) {
    const batch = items.slice(index, index + limit);
    results.push(...(await Promise.all(batch.map(task))));
  }

  return results;
}

async function main() {
  const dataset = await loadShohidDataset();
  const existingMartyrs = await prisma.martyr.findMany({
    select: {
      id: true,
      name: true,
      date: true,
      sourceKey: true,
      sourceSlug: true
    }
  });
  const existingBySourceKey = new Map(existingMartyrs.filter((martyr) => martyr.sourceKey).map((martyr) => [martyr.sourceKey, martyr.id]));
  const existingBySourceSlug = new Map();
  const existingByKey = new Map();

  for (const martyr of existingMartyrs) {
    if (martyr.sourceSlug && !martyr.sourceKey) {
      existingBySourceSlug.set(martyr.sourceSlug, [...(existingBySourceSlug.get(martyr.sourceSlug) ?? []), martyr.id]);
      continue;
    }

    if (!martyr.sourceKey) {
      const key = martyrKey(martyr);
      existingByKey.set(key, [...(existingByKey.get(key) ?? []), martyr.id]);
    }
  }
  const imports = [];
  let created = 0;
  let updated = 0;
  let skipped = 0;
  let fallbackCoordinates = 0;

  for (const [index, record] of dataset.entries()) {
    try {
      const data = toMartyrInput(record, index);
      if (data.location === defaultPlace.location && data.latitude === defaultPlace.latitude) {
        fallbackCoordinates += 1;
      }

      imports.push(data);
    } catch (error) {
      skipped += 1;
      console.warn(`Skipped ${record.slug ?? "unknown"}: ${error instanceof Error ? error.message : error}`);
    }
  }

  const results = await runLimited(imports, 20, async (data) => {
    const existingSlugIds = existingBySourceSlug.get(data.sourceSlug) ?? [];
    const existingSourceId = existingBySourceKey.get(data.sourceKey) ?? existingSlugIds.shift();
    const existingIds = existingByKey.get(martyrKey(data)) ?? [];
    const existingId = existingSourceId ?? existingIds.shift();

    if (existingId) {
      await prisma.martyr.update({
        where: { id: existingId },
        data
      });
      existingBySourceKey.set(data.sourceKey, existingId);
      existingBySourceSlug.set(data.sourceSlug, existingSlugIds);
      existingByKey.set(martyrKey(data), existingIds);
      return "updated";
    }

    const martyr = await prisma.martyr.create({ data });
    existingBySourceKey.set(data.sourceKey, martyr.id);
    return "created";
  });

  created = results.filter((result) => result === "created").length;
  updated = results.filter((result) => result === "updated").length;

  console.log(`Imported shohid.info martyrs. Source records: ${dataset.length}. Created: ${created}. Updated: ${updated}. Skipped: ${skipped}.`);
  console.log(`Records using Bangladesh fallback coordinates: ${fallbackCoordinates}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
