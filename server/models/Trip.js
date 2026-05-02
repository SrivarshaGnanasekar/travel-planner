const mongoose = require("mongoose");

const TripSchema =
new mongoose.Schema({

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  title: String,
  
  days: Number,
  persons: Number,
  startingLocation: String,

  destinations: [

    {
      place: String,

      startDate: Date,

      endDate: Date,

      notes: String,

      image: String
    }

  ],

  budget: {

    transport: Number,

    hotel: Number,

    food: Number,

    activities: Number

  },

  checklist: [

    {
      item: String,

      completed: Boolean
    }

  ]

});

module.exports =
mongoose.model("Trip", TripSchema);