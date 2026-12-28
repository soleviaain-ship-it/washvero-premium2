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
      !customer_name ||
      !phone ||
      !vehicle ||
      !service ||
      !booking_date ||
      !booking_time
    ) {
      return res.status(400).json({
        error: "Please fill all required booking details."
      });
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceKey) {
      return res.status(500).json({
        error: "Server configuration is incomplete."
      });
    }

    const response = await fetch(
      `${supabaseUrl}/rest/v1/bookings`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": serviceKey,
          "Authorization": `Bearer ${serviceKey}`,
          "Prefer": "return=representation"
        },
        body: JSON.stringify({
          customer_name: String(customer_name).trim().slice(0, 100),
          phone: String(phone).trim().slice(0, 20),
          vehicle: String(vehicle).trim().slice(0, 100),
          service: String(service).trim().slice(0, 100),
          booking_date,
          booking_time,
          status: "Pending"
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Supabase booking error:", data);
      return res.status(500).json({
        error: "Could not save booking."
      });
    }

    return res.status(201).json({
      success: true,
      booking: data[0]
    });

  } catch (error) {
    console.error("Booking API error:", error);
    return res.status(500).json({
      error: "Something went wrong."
    });
  }
}
