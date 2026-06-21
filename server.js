require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose  = require ('mongoose');
const Contact = require("./models/Contact");
const transporter = require("./config/nodemailer");







const app = express();

console.log("URI =", process.env.MONGO_URI);

mongoose.connect(process.env.MONGO_URI)
.then(() => {
  console.log("MongoDB Connected");
})
.catch((err) => {
  console.log("Mongo Error:", err);
});


app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend Running");
});

app.get("/test-email", async (req, res) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: "Portfolio Test Email",
      text: "Nodemailer is working successfully!",
    });

    res.send("Email Sent Successfully");
  } catch (error) {
    console.log(error);
    res.status(500).send(error.message);
  }
});

app.post("/contact", async (req, res) => {

  try {

 const { name, email, number , message } = req.body;


    const contact = await Contact.create({
      name,
      email,
      number,
      message,
    });

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,

      subject: `Portfolio Contact - ${name}`,

      html: `
        <h2>New Contact Form Submission</h2>

        <p><b>Name:</b> ${name}</p>

        <p><b>Email:</b> ${email}</p>

        <p><b>Number:</b> ${number}</p>

        <p><b>Message:</b></p>

        <p>${message}</p>
      `,
    });

    res.status(201).json({
      success: true,
      data: contact,
      message: "Message Sent Successfully"
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

});

  


app.listen(5000, () => {
  console.log("Server Running On Port 5000");
});