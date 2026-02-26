const express = require("express");
const cors = require("cors");
const { Sequelize, DataTypes, Op } = require("sequelize");

const app = express();
app.use(cors());
app.use(express.json());

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "./database.sqlite",
  logging: false,
});

// MODELI

// Definisanje modela User, Transaction i Goal
const User = sequelize.define("User", {
  username: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  firstName: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false },
  lastName: { type: DataTypes.STRING, allowNull: false },
  indexNumber: { type: DataTypes.STRING, allowNull: false },
  faculty: { type: DataTypes.STRING, allowNull: false },
  balance: { type: DataTypes.FLOAT, defaultValue: 1000000.0 },
  points: { type: DataTypes.INTEGER, defaultValue: 0 },
});

// Transakcije koje beleže slanje i primanje novca
const Transaction = sequelize.define("Transaction", {
  amount: { type: DataTypes.FLOAT, allowNull: false },
  type: { type: DataTypes.STRING, allowNull: false },
  otherUser: { type: DataTypes.STRING, allowNull: false },
  userId: { type: DataTypes.INTEGER, allowNull: false },
});

// Ciljevi štednje koje korisnici mogu postaviti
const Goal = sequelize.define("Goal", {
  name: { type: DataTypes.STRING, allowNull: false },
  targetAmount: { type: DataTypes.FLOAT, allowNull: false },
  currentAmount: { type: DataTypes.FLOAT, defaultValue: 0.0 },
  priority: { type: DataTypes.INTEGER, defaultValue: 1 }, // Niži broj = veći prioritet
  userId: { type: DataTypes.INTEGER, allowNull: false },
});

// RUTE

// 1. Dohvatanje ciljeva štednje
app.get("/api/goals/:userId", async (req, res) => {
  // Dohvata sve ciljeve za datog korisnika, sortirane po prioritetu
  const goals = await Goal.findAll({
    where: { userId: req.params.userId },
    order: [["priority", "ASC"]],
  });
  res.json(goals);
});

app.get("/api/users/:id", async (req, res) => {
  try {
    // Dohvatamo korisnika po ID-ju
    const user = await User.findByPk(req.params.id);
    if (!user)
      return res.status(404).json({ message: "Korisnik nije pronađen" });

    // Vraćamo sve bitne podatke uključujući novi balance i points
    res.json({
      id: user.id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      balance: user.balance,
      points: user.points,
      faculty: user.faculty,
      indexNumber: user.indexNumber,
    });
  } catch (error) {
    res.status(500).json({ message: "Greška na serveru" });
  }
});

// 2. Kreiranje novog cilja
// Ruta za kreiranje novog cilja
app.post("/api/goals", async (req, res) => {
  try {
    const { name, targetAmount, userId } = req.body;

    // Nađi koji je sledeći prioritet (da bi išli redom 1, 2, 3...)
    const lastGoal = await Goal.findOne({
      where: { userId },
      order: [["priority", "DESC"]],
    });

    // Ako postoji prethodni cilj, novi će imati prioritet +1, inače počinjemo od 1
    const priority = lastGoal ? lastGoal.priority + 1 : 1;

    const goal = await Goal.create({
      name,
      targetAmount: parseFloat(targetAmount),
      userId,
      priority,
    });

    res.json(goal);
  } catch (error) {
    console.error("Greška pri kreiranju cilja:", error);
    res.status(500).json({ message: "Neuspešno kreiranje cilja" });
  }
});

// 3. WATERFALL TRANSFER NA ŠTEDNJU
app.post('/api/savings/transfer', async (req, res) => {
  const t = await sequelize.transaction();
  try {
    // 1. Dohvati korisnika i njegove ciljeve unutar transakcije
    const { userId, amount } = req.body;
    let transferAmount = parseFloat(amount);
    let pointsEarned = 0;
    const user = await User.findByPk(userId, { transaction: t });
    
    // Provera slobodnih sredstava
    const totalInGoals = await Goal.sum('currentAmount', { where: { userId }, transaction: t }) || 0;
    const availableBalance = user.balance - totalInGoals;

    if (availableBalance < transferAmount) {
      throw new Error("Nemate dovoljno slobodnih sredstava.");
    }

    // 2. Ažuriraj stanje na računu korisnika
    const goals = await Goal.findAll({
      where: { userId, currentAmount: { [Op.lt]: sequelize.col('targetAmount') } },
      order: [['priority', 'ASC']],
      transaction: t
    });

    for (let goal of goals) {
      if (transferAmount <= 0) break;
      
      const needed = goal.targetAmount - goal.currentAmount;
      const toAdd = Math.min(needed, transferAmount);
      
      goal.currentAmount += toAdd;
      transferAmount -= toAdd;

      // PROVERA ZA FINISH: Ako je cilj upravo ispunjen
      if (goal.currentAmount >= goal.targetAmount) {
        pointsEarned += 100; // Nagrada za ispunjen cilj
      }
      
      await goal.save({ transaction: t });
    }

    // Ako je bilo ispunjenih ciljeva, ažuriraj poene korisnika
    if (pointsEarned > 0) {
      user.points += pointsEarned;
      await user.save({ transaction: t });
    }

    await t.commit();
    res.json({ 
      message: pointsEarned > 0 
        ? `Cilj ispunjen! Zaradili ste ${pointsEarned} poena!` 
        : "Novac uspešno dodat na štednju." 
    });
  } catch (error) {
    await t.rollback();
    res.status(400).json({ message: error.message });
  }
});

// ADMIN RUTA ZA DODAVANJE NOVCA (TEST)
app.post("/api/admin/add-money", async (req, res) => {
  const { userId } = req.body;
  const user = await User.findByPk(userId);
  user.balance += 1000000;
  await user.save();
  res.json({ newBalance: user.balance });
});

// RUTA ZA TRANSFER NOVCA SA RAČUNA NA ŠTEDNJU (BEZ WATERFALL LOGIKE, SAMO PROSTO PREBACIVANJE)
app.post("/api/savings/transfer", async (req, res) => {
  try {
    const { userId, amount } = req.body;
    const user = await User.findByPk(userId);
    const transferAmount = parseFloat(amount);

    if (user.balance < transferAmount)
      return res.status(400).json({ message: "Nedovoljno sredstava" });

    user.balance -= transferAmount;
    user.savingsBalance += transferAmount;
    await user.save();

    res.json({ newBalance: user.balance, newSavings: user.savingsBalance });
  } catch (e) {
    res.status(500).send();
  }
});

//REGISTRACIJA
app.post("/api/register", async (req, res) => {
  try {
    const {
      username,
      password,
      email,
      firstName,
      lastName,
      indexNumber,
      faculty,
    } = req.body;
    await User.create({
      username,
      password,
      email,
      firstName,
      lastName,
      indexNumber,
      faculty,
    });
    res.status(201).json({ message: "Uspešna registracija!" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Greška pri registraciji", details: error.message });
  }
});

// --- LOGIN ---
app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ where: { username } });
    if (!user || user.password !== password) {
      return res
        .status(401)
        .json({ message: "Neispravno korisničko ime ili lozinka" });
    }
    res.json({
      message: "Uspešna prijava",
      user: {
        id: user.id,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        balance: user.balance,
        points: user.points,
        faculty: user.faculty,
        indexNumber: user.indexNumber,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Greška na serveru" });
  }
});

// --- TRANSFER NOVCA ---
app.post("/api/transfer", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { senderId, receiverUsername, amount } = req.body;
    const transferAmount = parseFloat(amount);

    if (!transferAmount || transferAmount <= 0)
      throw new Error("Iznos mora biti veći od 0");

    const sender = await User.findByPk(senderId, { transaction: t });
    // 1. Izračunaj koliko je novca trenutno u štednji
    const totalInSavings =
      (await Goal.sum("currentAmount", {
        where: { userId: sender.id },
        transaction: t,
      })) || 0;
    const availableToSpend = sender.balance - totalInSavings;

    // 2. Proveri da li korisnik ima dovoljno RASPOLOŽIVOG novca
    if (availableToSpend < transferAmount) {
      await t.rollback();
      return res.status(400).json({
        message: `Nedovoljno raspoloživih sredstava. Imate ${totalInSavings} RSD u štednji.`,
      });
    }
    if (sender.balance < transferAmount)
      throw new Error("Nedovoljno sredstava na računu");

    const receiver = await User.findOne({
      where: { username: receiverUsername },
      transaction: t,
    });
    if (!receiver)
      throw new Error("Primalac sa tim korisničkim imenom ne postoji");
    if (receiver.id === sender.id)
      throw new Error("Ne možete slati novac sami sebi");

    // Ažuriranje stanja
    sender.balance -= transferAmount;
    receiver.balance += transferAmount;
    sender.points += Math.floor(transferAmount / 100);

    await sender.save({ transaction: t });
    await receiver.save({ transaction: t });

    // Zapisivanje u istoriju za oba korisnika
    await Transaction.create(
      {
        amount: transferAmount,
        type: "SEND",
        otherUser: receiver.username,
        userId: sender.id,
      },
      { transaction: t },
    );

    await Transaction.create(
      {
        amount: transferAmount,
        type: "RECEIVE",
        otherUser: sender.username,
        userId: receiver.id,
      },
      { transaction: t },
    );

    await t.commit();
    res.json({
      message: "Transfer uspešno izvršen!",
      newBalance: sender.balance,
      newPoints: sender.points,
    });
  } catch (error) {
    await t.rollback();
    res.status(400).json({ message: error.message });
  }
});

// --- ISTORIJA TRANSAKCIJA ---
app.get("/api/transactions/:userId", async (req, res) => {
  try {
    const transactions = await Transaction.findAll({
      where: { userId: req.params.userId },
      order: [["createdAt", "DESC"]],
      limit: 15,
    });
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ message: "Greška pri dohvatanju istorije" });
  }
});

// 4. Pokretanje baze i servera
const PORT = 5001;
// Izmeni dno server/index.js fajla
sequelize.sync().then(() => {
  app.listen(PORT, () =>
    console.log(`🚀 Server na portu ${PORT} i tabela Goals je spremna.`),
  );
});
