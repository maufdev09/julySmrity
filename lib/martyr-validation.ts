export type MartyrInput = {
  name: string;
  image: string;
  location: string;
  latitude: number;
  longitude: number;
  date: Date;
  description: string;
};

export async function parseMartyrInput(request: Request): Promise<MartyrInput> {
  const body = await request.json();
  const latitude = Number(body.latitude);
  const longitude = Number(body.longitude);
  const date = new Date(body.date);

  if (!body.name || !body.location || !body.description || !body.image) {
    throw new Error("Name, image, location, and description are required.");
  }

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error("Latitude and longitude must be valid numbers.");
  }

  if (Number.isNaN(date.getTime())) {
    throw new Error("Date must be valid.");
  }

  return {
    name: String(body.name).trim(),
    image: String(body.image).trim(),
    location: String(body.location).trim(),
    latitude,
    longitude,
    date,
    description: String(body.description).trim()
  };
}
