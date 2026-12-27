
const express = require("express");
const session = require("express-session");
const passport = require("passport");
const DiscordStrategy = require("passport-discord").Strategy;

const app = express();

app.set("trust proxy", 1);

app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: true,
    httpOnly: true,
    sameSite: "lax"
  }
}));

app.use(passport.initialize());
app.use(passport.session());

// عرض ملفات الموقع من مجلد public
app.use(express.static("public"));

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

passport.use(new DiscordStrategy({
  clientID: process.env.DISCORD_CLIENT_ID,
  clientSecret: process.env.DISCORD_CLIENT_SECRET,
  callbackURL: process.env.DISCORD_REDIRECT_URI,
  scope: ["identify"]
}, (accessToken, refreshToken, profile, done) => {
  done(null, {
    id: profile.id,
    username: profile.username,
    avatar: profile.avatar
  });
}));

// تسجيل الدخول بديسكورد
app.get("/auth/discord",
  passport.authenticate("discord")
);

// الرجوع بعد تسجيل الدخول
app.get("/auth/discord/callback",
  passport.authenticate("discord", {
    failureRedirect: "/"
  }),
  (req, res) => {
    res.redirect("/profile");
  }
);

// صفحة العضو
app.get("/profile", (req, res) => {
  if (!req.isAuthenticated()) {
    return res.redirect("/auth/discord");
  }

  res.json(req.user);
});

// تسجيل الخروج
app.get("/logout", (req, res) => {
  req.logout(() => {
    res.redirect("/");
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`ELITE HUB running on port ${PORT}`);
});
