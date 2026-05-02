const router = require("express").Router();

const auth = require("../middleware/auth");
const Trip = require("../models/Trip");

// ✅ GROQ SETUP (FIXED)
const OpenAI = require("openai");

const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: "https://api.groq.com/openai/v1"
});


// =========================
// CREATE TRIP
// =========================
router.post("/create", auth, async (req, res) => {
  try {
    console.log("Incoming Trip Data:", req.body);

    const trip = new Trip({
      ...req.body,
      userId: req.user.id
    });

    await trip.save();

    res.json(trip);
  } catch (err) {
    console.log("Trip Creation Error:", err);
    res.status(500).json({ message: err.message });
  }
});


// =========================
// GET TRIPS
// =========================
router.get("/", auth, async (req, res) => {
  try {
    const trips = await Trip.find({ userId: req.user.id });
    res.json(trips);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =========================
// DELETE TRIP
// =========================
router.delete("/:id", auth, async (req, res) => {
  try {
    await Trip.findByIdAndDelete(req.params.id);
    res.json({ msg: "Trip deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// =========================
// UPDATE TRIP
// =========================
router.put("/:id", auth, async (req, res) => {
  try {
    const updatedTrip = await Trip.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updatedTrip);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
});


// =========================
// CHECKLIST TOGGLE
// =========================
router.put("/:tripId/checklist/:index", auth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);

    if (!trip) {
      return res.status(404).json({ message: "Trip not found" });
    }

    const index = parseInt(req.params.index);

    if (
      !trip.checklist ||
      index < 0 ||
      index >= trip.checklist.length
    ) {
      return res.status(400).json({ message: "Invalid index" });
    }

    trip.checklist[index].completed =
      !trip.checklist[index].completed;

    await trip.save();

    res.json(trip);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: err.message });
  }
});


// =========================
// AI ITINERARY (GROQ FIXED)
// =========================
router.post("/ai-itinerary", auth, async (req, res) => {
  try {
    const { place, days, budget, persons, startingLocation } = req.body;

    console.log("AI Request:", req.body);

    // ✅ VALIDATION
    if (!place || !days || !budget) {
      return res.status(400).json({
        message: "place, days, budget required"
      });
    }

    // 💰 Budget breakdown (you already send total, so we split logically)
    const totalBudget = Number(budget);

    const hotelBudget = Math.round(totalBudget * 0.4);
    const foodBudget = Math.round(totalBudget * 0.25);
    const transportBudget = Math.round(totalBudget * 0.2);
    const activityBudget = Math.round(totalBudget * 0.15);

    // 🧠 AIRBNB-STYLE STRICT PROMPT
    const prompt = `
You are a WORLD-CLASS TRAVEL PLANNER AI like Airbnb Trips + TripAdvisor.

You MUST follow STRICT OUTPUT FORMAT.

RULES:
- Do NOT hallucinate extra money
- Use ONLY given budget breakdown
- Be realistic for Indian travelers
- Keep output structured and UI-friendly
- No long paragraphs
- Use clean sections and bullet points only

TRIP DETAILS:
Destination: ${place}
Days: ${days}
Persons: ${persons ? persons : "Not specified"}
Starting Location: ${startingLocation ? startingLocation : "Not specified"}
Total Budget: ₹${totalBudget}

BUDGET BREAKDOWN (MANDATORY USE):
- Hotel: ₹${hotelBudget}
- Food: ₹${foodBudget}
- Transport: ₹${transportBudget}
- Activities: ₹${activityBudget}

OUTPUT FORMAT (VERY IMPORTANT):

Return in this exact structure:

🏡 TRIP SUMMARY
- Source to Destination: ${startingLocation ? startingLocation : "?"} -> ${place}
- Duration: ${days} Days for ${persons ? persons : "1"} Persons
- Style: Budget / Mid-range / Premium (choose one)

📍 DAY-WISE ITINERARY

Day 1:
- Morning: (short activity + place)
- Afternoon: (activity)
- Evening: (experience)

Day 2:
- Morning: ...
- Afternoon: ...
- Evening: ...

(continue till Day ${days})

🍛 FOOD SUGGESTIONS
- 3 local foods to try in ${place}

📌 MUST-VISIT PLACES
- 5 bullet points

💰 BUDGET BREAKDOWN
- Hotel: ₹${hotelBudget}
- Food: ₹${foodBudget}
- Transport: ₹${transportBudget}
- Activities: ₹${activityBudget}

🎯 TRAVEL TIPS
- 4 practical tips for travelers
`;

    // 🤖 GROQ CALL
    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.6
    });

    let itinerary =
      response?.choices?.[0]?.message?.content;

    if (!itinerary) {
      return res.status(500).json({
        message: "Empty AI response"
      });
    }

    // 🧹 CLEAN OUTPUT (optional safety)
    itinerary = itinerary.replace(/\*\*Total.*?\n/g, "");

    res.json({ itinerary });

  } catch (err) {
    console.log("GROQ ERROR:", err);

    res.status(500).json({
      message: "AI generation failed",
      error: err.message
    });
  }
});
module.exports = router;