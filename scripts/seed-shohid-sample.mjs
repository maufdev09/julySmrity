import { PrismaClient } from "@prisma/client";
import vm from "node:vm";

const SOURCE_URL = "https://shohid.info/?lang=en";
const SOURCE_ORIGIN = "https://shohid.info";

const prisma = new PrismaClient();

const selectedRecords = {
  "abu-sayed": {
    location: "Begum Rokeya University, Rangpur",
    latitude: 25.7156,
    longitude: 89.2601,
    description:
      "Student at Begum Rokeya University, Rangpur. The public source listing describes his death on July 16 during the quota reform protest near the university after police fired rubber bullets."
  },
  "faisal-ahmed-shanto": {
    location: "Omargani M.E.S. College, Chittagong",
    latitude: 22.3569,
    longitude: 91.821,
    description:
      "Student of Omargani M.E.S. College, Chittagong, listed among those martyred on July 16 during the movement."
  },
  "md-wasim-akrum": {
    location: "Chittagong College, Chittagong",
    latitude: 22.3498,
    longitude: 91.8377,
    description:
      "Student of Chittagong College from Pekua, Cox's Bazar, listed as martyred on July 16 during the movement."
  },
  "md-faruk": {
    location: "Sholoshahar, Chattogram",
    latitude: 22.3667,
    longitude: 91.8214,
    description:
      "Worker at a chair shop in Sholoshahar, Chattogram. The source listing says he was shot during clashes near Sholoshahar on July 16."
  },
  "sakib-hasan": {
    location: "Sayedabad/Jatrabari, Dhaka",
    latitude: 23.7104,
    longitude: 90.4349,
    description:
      "Student of R.K. Chowdhury School & College in Sayedabad/Jatrabari, Dhaka, listed as martyred on July 17."
  },
  "tahmid-tamim": {
    location: "Qadir Mollah High School, Narsingdi",
    latitude: 23.9208,
    longitude: 90.7176,
    description:
      "Student of Qadir Mollah High School, Narsingdi, listed as martyred on July 18 during the movement."
  },
  "shykh-aashhabul-yamin": {
    location: "Military Institute of Science and Technology, Dhaka",
    latitude: 23.8377,
    longitude: 90.3578,
    description:
      "MIST computer science student. The source listing notes he was killed by police gunfire on July 18."
  },
  "md-jamal": {
    location: "Jalkuri Bus Stand, Siddhirganj, Narayanganj",
    latitude: 23.684,
    longitude: 90.5051,
    description:
      "Vegetable seller connected to Jalkuri Bus Stand, Siddhirganj, Narayanganj. The source listing says he was martyred by firing while protesting."
  }
};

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

function toMartyrInput(record, override) {
  return {
    name: record.en.name.trim(),
    image: record.isPictureNotFound ? `${SOURCE_ORIGIN}/shohid/unknown-dead-body.jpg` : `${SOURCE_ORIGIN}/shohid/${record.slug}.jpg`,
    location: override.location,
    latitude: override.latitude,
    longitude: override.longitude,
    date: parseBangladeshDate(record.diedDate),
    description: override.description
  };
}

async function main() {
  const dataset = await loadShohidDataset();
  let created = 0;
  let updated = 0;

  for (const [slug, override] of Object.entries(selectedRecords)) {
    const record = dataset.find((item) => item.slug === slug);
    if (!record) {
      console.warn(`Skipped missing source record: ${slug}`);
      continue;
    }

    const data = toMartyrInput(record, override);
    const existing = await prisma.martyr.findFirst({
      where: {
        name: data.name,
        date: data.date
      }
    });

    if (existing) {
      await prisma.martyr.update({
        where: { id: existing.id },
        data
      });
      updated += 1;
    } else {
      await prisma.martyr.create({ data });
      created += 1;
    }
  }

  console.log(`Seeded shohid.info sample. Created: ${created}. Updated: ${updated}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
