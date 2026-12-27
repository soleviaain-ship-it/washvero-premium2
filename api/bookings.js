import { Client, TablesDB, ID } from "node-appwrite";

const client = new Client()
  .setEndpoint(process.env.APPWRITE_ENDPOINT)
  .setProject(process.env.APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const tablesDB = new TablesDB(client);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const {
      customer_name,
      phone,
      vehicle,
      service,
      booking_date,
      booking_time
    } = req.body || {};

    if (
      !customer_name || !phone || !vehicle ||
      !service || !booking_date || !booking_time
    ) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const row = await tablesDB.createRow({
      databaseId: process.env.APPWRITE_DATABASE_ID,
      tableId: process.env.APPWRITE_BOOKINGS_TABLE_ID,
      rowId: ID.unique(),
      data: {
        customer_name,
        phone,
        vehicle,
        service,
        booking_date,
        booking_time,
        status: "Pending"
      }
    });

    return res.status(201).json({
      success: true,
      bookingId: row.$id
    });
  } catch (error) {
    console.error("Booking error:", error);
    return res.status(500).json({ error: "Booking could not be saved" });
  }
}
