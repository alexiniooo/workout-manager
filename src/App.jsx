import { useEffect, useMemo, useState } from "react";
import "./App.css";

const today = () => new Date().toISOString().slice(0, 10);

const defaultExercises = [
  { id: 1, name: "შტანგის ჟიმი", muscle: "მკერდი", sets: 4, reps: 10 },
  { id: 2, name: "ჰანტელების ჟიმი", muscle: "მკერდი", sets: 3, reps: 12 },
  { id: 3, name: "ზედა ბლოკის მოქაჩვა", muscle: "ზურგი", sets: 4, reps: 10 },
  { id: 4, name: "შტანგის მოქაჩვა", muscle: "ზურგი", sets: 3, reps: 10 },
  { id: 5, name: "მხრების ჟიმი", muscle: "მხრები", sets: 3, reps: 10 },
  { id: 6, name: "გვერდითი აწევა", muscle: "მხრები", sets: 3, reps: 12 },
  { id: 7, name: "ჩაჯდომა შტანგით", muscle: "ფეხები", sets: 4, reps: 8 },
  { id: 8, name: "ბიცეფსის მოხრა", muscle: "ხელები", sets: 3, reps: 12 },
  { id: 9, name: "ტრიცეფსის გაშლა", muscle: "ხელები", sets: 3, reps: 12 },
  { id: 10, name: "მუცლის პრესი", muscle: "პრესი", sets: 3, reps: 15 },
];

const defaultWorkouts = [
  {
    id: 1,
    name: "მკერდი და ტრიცეფსი",
    group: "მკერდი",
    duration: 65,
    date: today(),
    exercises: 5,
  },
  {
    id: 2,
    name: "ზურგი და ბიცეფსი",
    group: "ზურგი",
    duration: 55,
    date: today(),
    exercises: 6,
  },
  {
    id: 3,
    name: "ფეხები და პრესი",
    group: "ფეხები",
    duration: 70,
    date: today(),
    exercises: 5,
  },
];

function loadData(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved === null ? fallback : JSON.parse(saved);
  } catch {
    return fallback;
  }
}

function formatTime(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function formatDate(date) {
  if (!date) return "";
  return new Date(`${date}T12:00:00`).toLocaleDateString("ka-GE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function App() {
  const [page, setPage] = useState("მთავარი");
  const [workouts, setWorkouts] = useState(() =>
    loadData("fit-workouts", defaultWorkouts)
  );
  const [exercises, setExercises] = useState(() =>
    loadData("fit-exercises", defaultExercises)
  );
  const [weight, setWeight] = useState(() => loadData("fit-weight", "65.5"));
  const [goal, setGoal] = useState(() => loadData("fit-goal", "75"));
  const [username, setUsername] = useState(() =>
    loadData("fit-name", "სპორტსმენი")
  );
  const [height, setHeight] = useState(() => loadData("fit-height", "175"));
  const [weightHistory, setWeightHistory] = useState(() =>
    loadData("fit-weight-history", [{ id: 1, weight: 65.5, date: today() }])
  );

  // კვების კონტროლის მონაცემები
  const [foods, setFoods] = useState(() => loadData("fit-foods", []));
  const [nutritionGoals, setNutritionGoals] = useState(() =>
    loadData("fit-nutrition-goals", {
      calories: 2800,
      protein: 120,
      carbs: 350,
      fats: 80,
    })
  );

  const [foodForm, setFoodForm] = useState({
    name: "",
    meal: "საუზმე",
    calories: "",
    protein: "",
    carbs: "",
    fats: "",
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ყველა");
  const [selectedDate, setSelectedDate] = useState(today());
  const [workoutModal, setWorkoutModal] = useState(false);
  const [exerciseModal, setExerciseModal] = useState(false);
  const [editingExercise, setEditingExercise] = useState(null);
  const [session, setSession] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [restSeconds, setRestSeconds] = useState(0);
  const [restActive, setRestActive] = useState(false);

  const [workoutForm, setWorkoutForm] = useState({
    name: "",
    group: "მკერდი",
    duration: "60",
    exercises: "5",
  });

  const [exerciseForm, setExerciseForm] = useState({
    name: "",
    muscle: "მკერდი",
    sets: "3",
    reps: "10",
  });

  const [weightInput, setWeightInput] = useState("");

  // არსებული მონაცემების შენახვა
  useEffect(
    () => localStorage.setItem("fit-workouts", JSON.stringify(workouts)),
    [workouts]
  );
  useEffect(
    () => localStorage.setItem("fit-exercises", JSON.stringify(exercises)),
    [exercises]
  );
  useEffect(
    () => localStorage.setItem("fit-weight", JSON.stringify(weight)),
    [weight]
  );
  useEffect(
    () => localStorage.setItem("fit-goal", JSON.stringify(goal)),
    [goal]
  );
  useEffect(
    () => localStorage.setItem("fit-name", JSON.stringify(username)),
    [username]
  );
  useEffect(
    () => localStorage.setItem("fit-height", JSON.stringify(height)),
    [height]
  );
  useEffect(
    () =>
      localStorage.setItem("fit-weight-history", JSON.stringify(weightHistory)),
    [weightHistory]
  );

  // კვების მონაცემების შენახვა
  useEffect(() => {
    localStorage.setItem("fit-foods", JSON.stringify(foods));
  }, [foods]);

  useEffect(() => {
    localStorage.setItem("fit-nutrition-goals", JSON.stringify(nutritionGoals));
  }, [nutritionGoals]);

  useEffect(() => {
    if (!session) return undefined;
    const timer = setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [session]);

  useEffect(() => {
    if (!restActive || restSeconds <= 0) return undefined;
    const timer = setInterval(() => {
      setRestSeconds((value) => {
        if (value <= 1) {
          setRestActive(false);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [restActive, restSeconds > 0]);

  const totalMinutes = workouts.reduce(
    (sum, item) => sum + Number(item.duration || 0),
    0
  );
  const currentWeight = Number(weight) || 0;
  const targetWeight = Number(goal) || 1;
  const progress = Math.min(
    100,
    Math.max(0, (currentWeight / targetWeight) * 100)
  );

  const filteredExercises = useMemo(
    () =>
      exercises.filter((exercise) => {
        const matchesSearch = exercise.name
          .toLowerCase()
          .includes(search.toLowerCase());
        const matchesFilter = filter === "ყველა" || exercise.muscle === filter;
        return matchesSearch && matchesFilter;
      }),
    [exercises, search, filter]
  );

  const weeklyWorkouts = workouts.filter((item) => {
    const date = new Date(`${item.date}T12:00:00`);
    const now = new Date();
    const difference = (now - date) / 86400000;
    return difference >= 0 && difference < 7;
  });

  // დღევანდელი კვების ჩანაწერები და ჯამები
  const todayFoods = foods.filter((food) => food.date === today());

  const nutritionTotals = todayFoods.reduce(
    (total, food) => ({
      calories: total.calories + Number(food.calories || 0),
      protein: total.protein + Number(food.protein || 0),
      carbs: total.carbs + Number(food.carbs || 0),
      fats: total.fats + Number(food.fats || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

  function nutritionPercent(value, target) {
    if (!target || target <= 0) return 0;
    return Math.min(100, (value / target) * 100);
  }

  function addFood(event) {
    event.preventDefault();

    if (!foodForm.name.trim() || foodForm.calories === "") return;

    const newFood = {
      id: Date.now(),
      name: foodForm.name.trim(),
      meal: foodForm.meal,
      calories: Math.max(0, Number(foodForm.calories) || 0),
      protein: Math.max(0, Number(foodForm.protein) || 0),
      carbs: Math.max(0, Number(foodForm.carbs) || 0),
      fats: Math.max(0, Number(foodForm.fats) || 0),
      date: today(),
    };

    setFoods((previous) => [newFood, ...previous]);

    setFoodForm({
      name: "",
      meal: "საუზმე",
      calories: "",
      protein: "",
      carbs: "",
      fats: "",
    });
  }

  function deleteFood(id) {
    setFoods((previous) => previous.filter((food) => food.id !== id));
  }

  function addWorkout(event) {
    event.preventDefault();
    if (!workoutForm.name.trim()) return;

    const workout = {
      id: Date.now(),
      name: workoutForm.name.trim(),
      group: workoutForm.group,
      duration: Number(workoutForm.duration) || 0,
      exercises: Number(workoutForm.exercises) || 0,
      date: selectedDate,
    };

    setWorkouts((previous) => [workout, ...previous]);
    setWorkoutForm({
      name: "",
      group: "მკერდი",
      duration: "60",
      exercises: "5",
    });
    setWorkoutModal(false);
  }

  function deleteWorkout(id) {
    if (window.confirm("ნამდვილად გსურს ამ ვარჯიშის წაშლა?")) {
      setWorkouts((previous) => previous.filter((item) => item.id !== id));
    }
  }

  function openExerciseForm(exercise = null) {
    setEditingExercise(exercise);
    setExerciseForm(
      exercise
        ? {
            name: exercise.name,
            muscle: exercise.muscle,
            sets: String(exercise.sets),
            reps: String(exercise.reps),
          }
        : { name: "", muscle: "მკერდი", sets: "3", reps: "10" }
    );
    setExerciseModal(true);
  }

  function saveExercise(event) {
    event.preventDefault();
    const item = {
      id: editingExercise?.id || Date.now(),
      name: exerciseForm.name.trim(),
      muscle: exerciseForm.muscle,
      sets: Number(exerciseForm.sets) || 3,
      reps: Number(exerciseForm.reps) || 10,
    };

    if (editingExercise) {
      setExercises((previous) =>
        previous.map((exercise) => (exercise.id === item.id ? item : exercise))
      );
    } else {
      setExercises((previous) => [item, ...previous]);
    }

    setExerciseModal(false);
    setEditingExercise(null);
  }

  function deleteExercise(id) {
    if (window.confirm("ნამდვილად გსურს სავარჯიშოს წაშლა?")) {
      setExercises((previous) => previous.filter((item) => item.id !== id));
    }
  }

  function startWorkout(workout) {
    setElapsed(0);
    setRestSeconds(0);
    setRestActive(false);
    setSession({ ...workout, completedSets: 0 });
  }

  function finishWorkout() {
    if (!session) return;
    const minutes = Math.max(1, Math.round(elapsed / 60));
    setWorkouts((previous) => [
      {
        id: Date.now(),
        name: session.name,
        group: session.group,
        duration: minutes,
        exercises: session.exercises,
        date: today(),
      },
      ...previous,
    ]);
    setSession(null);
    setElapsed(0);
    setRestActive(false);
    setRestSeconds(0);
  }

  function addWeightEntry(event) {
    event.preventDefault();
    const value = Number(weightInput);
    if (!value || value <= 0) return;
    setWeight(String(value));
    setWeightHistory((previous) => [
      { id: Date.now(), weight: value, date: today() },
      ...previous,
    ]);
    setWeightInput("");
  }

  function changeSet(amount) {
    setSession((previous) =>
      previous
        ? {
            ...previous,
            completedSets: Math.max(0, previous.completedSets + amount),
          }
        : previous
    );
  }

  const menuItems = [
    ["მთავარი", "⌂"],
    ["ვარჯიშები", "▤"],
    ["სავარჯიშოები", "✦"],
    ["კვება", "🍎"],
    ["პროგრესი", "↗"],
    ["კალენდარი", "▦"],
    ["პროფილი", "◉"],
  ];

  const title = page === "მთავარი" ? "მთავარი გვერდი" : page;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">ფ</div>
          <div>
            <strong>
              ჩემი<span>ფიტნესი</span>
            </strong>
            <small>შენი გზა ძლიერებისკენ</small>
          </div>
        </div>

        <div className="menu-title">მთავარი მენიუ</div>
        <nav className="navigation">
          {menuItems.map(([name, icon]) => (
            <button
              key={name}
              className={page === name ? "menu-button active" : "menu-button"}
              onClick={() => setPage(name)}
            >
              <span className="menu-icon">{icon}</span>
              <span>{name}</span>
              {name === "ვარჯიშები" && <small>{workouts.length}</small>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="motivation">
            <div>✦</div>
            <strong>არ გაჩერდე!</strong>
            <p>ყოველი ვარჯიში ერთი ნაბიჯით გვაახლოებს მიზანთან.</p>
          </div>
          <div className="sidebar-footer">შექმნილია შენი პროგრესისთვის</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <div className="breadcrumb">ჩემი ფიტნესი / {page}</div>
            <h1>{title}</h1>
          </div>
          <div className="top-right">
            <div className="today-date">◷ {formatDate(today())}</div>
            <div className="avatar">{username.charAt(0).toUpperCase()}</div>
          </div>
        </header>

        {page === "მთავარი" && (
          <>
            <section className="welcome">
              <div>
                <span className="eyebrow">შენი ფიტნეს მოგზაურობა</span>
                <h2>გამარჯობა, {username}! 💪</h2>
                <p>დღესაც ერთი ნაბიჯით მიუახლოვდი შენს საუკეთესო ვერსიას.</p>
              </div>
              <button
                className="primary-button"
                onClick={() => setWorkoutModal(true)}
              >
                ＋ ახალი ვარჯიში
              </button>
            </section>

            <section className="stats-grid">
              <div className="stat-card purple">
                <div className="stat-heading">
                  <span>ვარჯიშების რაოდენობა</span>
                  <i>▤</i>
                </div>
                <strong>{workouts.length}</strong>
                <small>სულ ჩატარებული ვარჯიში</small>
                <div className="stat-line" />
              </div>
              <div className="stat-card blue">
                <div className="stat-heading">
                  <span>ვარჯიშის დრო</span>
                  <i>◷</i>
                </div>
                <strong>
                  {totalMinutes}
                  <small> წთ</small>
                </strong>
                <small>სულ დახარჯული დრო</small>
                <div className="stat-line" />
              </div>
              <div className="stat-card green">
                <div className="stat-heading">
                  <span>მიმდინარე წონა</span>
                  <i>↗</i>
                </div>
                <strong>
                  {weight}
                  <small> კგ</small>
                </strong>
                <small>ბოლო დაფიქსირებული წონა</small>
                <div className="stat-line" />
              </div>
              <div className="stat-card orange">
                <div className="stat-heading">
                  <span>კვირის ვარჯიშები</span>
                  <i>◎</i>
                </div>
                <strong>{weeklyWorkouts.length}</strong>
                <small>ბოლო შვიდი დღის განმავლობაში</small>
                <div className="stat-line" />
              </div>
            </section>

            <section className="content-grid">
              <div className="panel">
                <div className="panel-heading">
                  <div>
                    <h3>ბოლო ვარჯიშები</h3>
                    <p>შენი ბოლო აქტივობები</p>
                  </div>
                  <button
                    className="text-button"
                    onClick={() => setPage("ვარჯიშები")}
                  >
                    ყველას ნახვა →
                  </button>
                </div>
                <div className="workout-list">
                  {workouts.slice(0, 5).map((item) => (
                    <div className="workout-row" key={item.id}>
                      <div className="workout-icon">✦</div>
                      <div className="workout-info">
                        <strong>{item.name}</strong>
                        <span>
                          {item.group} · {item.exercises} სავარჯიშო ·{" "}
                          {formatDate(item.date)}
                        </span>
                      </div>
                      <div className="workout-time">{item.duration} წთ</div>
                      <button
                        className="delete-button"
                        onClick={() => deleteWorkout(item.id)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {workouts.length === 0 && (
                    <div className="empty">ჯერ ვარჯიში არ დაგიმატებია.</div>
                  )}
                </div>
              </div>

              <div className="panel goal-panel">
                <div className="panel-heading">
                  <div>
                    <h3>წონის მიზანი</h3>
                    <p>აკონტროლე შენი შედეგი</p>
                  </div>
                  <span className="goal-icon">◎</span>
                </div>
                <div className="weight-number">
                  {weight} <small>კგ</small>
                </div>
                <div className="goal-labels">
                  <span>მიმდინარე</span>
                  <span>მიზანი: {goal} კგ</span>
                </div>
                <div className="progress-track">
                  <div style={{ width: `${progress}%` }} />
                </div>
                <div className="weight-fields">
                  <label>
                    მიმდინარე წონა
                    <input
                      type="number"
                      step="0.1"
                      value={weight}
                      onChange={(event) => setWeight(event.target.value)}
                    />
                  </label>
                  <label>
                    სასურველი წონა
                    <input
                      type="number"
                      step="0.1"
                      value={goal}
                      onChange={(event) => setGoal(event.target.value)}
                    />
                  </label>
                </div>
                <div className="goal-percentage">
                  {Math.round(progress)}% მიზნის მაჩვენებელი
                </div>
              </div>
            </section>

            <section className="panel bottom-panel">
              <div className="panel-heading">
                <div>
                  <h3>პოპულარული სავარჯიშოები</h3>
                  <p>შენი სავარჯიშოების ბიბლიოთეკა</p>
                </div>
                <button
                  className="text-button"
                  onClick={() => setPage("სავარჯიშოები")}
                >
                  ყველას ნახვა →
                </button>
              </div>
              <div className="exercise-grid">
                {exercises.slice(0, 4).map((item) => (
                  <div className="exercise-card" key={item.id}>
                    <div className="exercise-icon">✧</div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.muscle} · {item.sets} × {item.reps}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {page === "ვარჯიშები" && (
          <section className="panel page-panel">
            <div className="panel-heading">
              <div>
                <h3>ჩემი ვარჯიშები</h3>
                <p>დაგეგმე, დაიწყე და მართე შენი სავარჯიშო სესიები</p>
              </div>
              <button
                className="primary-button"
                onClick={() => setWorkoutModal(true)}
              >
                ＋ ახალი ვარჯიში
              </button>
            </div>
            {workouts.map((item) => (
              <div className="workout-row" key={item.id}>
                <div className="workout-icon">✦</div>
                <div className="workout-info">
                  <strong>{item.name}</strong>
                  <span>
                    {item.group} · {formatDate(item.date)} · {item.exercises}{" "}
                    სავარჯიშო
                  </span>
                </div>
                <div className="workout-time">{item.duration} წთ</div>
                <button
                  className="start-button"
                  onClick={() => startWorkout(item)}
                >
                  დაწყება
                </button>
                <button
                  className="delete-button"
                  onClick={() => deleteWorkout(item.id)}
                >
                  ×
                </button>
              </div>
            ))}
            {workouts.length === 0 && (
              <div className="empty">ვარჯიშები ჯერ არ არის დამატებული.</div>
            )}
          </section>
        )}

        {page === "სავარჯიშოები" && (
          <section className="panel page-panel">
            <div className="panel-heading">
              <div>
                <h3>სავარჯიშოების ბიბლიოთეკა</h3>
                <p>დაამატე, შეცვალე ან წაშალე სავარჯიშოები</p>
              </div>
              <button
                className="primary-button"
                onClick={() => openExerciseForm()}
              >
                ＋ დამატება
              </button>
            </div>
            <input
              className="search-input"
              placeholder="მოძებნე სავარჯიშო..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <div className="filters">
              {[
                "ყველა",
                "მკერდი",
                "ზურგი",
                "მხრები",
                "ფეხები",
                "ხელები",
                "პრესი",
                "სხვა",
              ].map((item) => (
                <button
                  key={item}
                  className={filter === item ? "filter selected" : "filter"}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="exercise-grid">
              {filteredExercises.map((item) => (
                <div className="exercise-card" key={item.id}>
                  <div className="exercise-icon">✧</div>
                  <strong>{item.name}</strong>
                  <span>
                    {item.muscle} · {item.sets} × {item.reps}
                  </span>
                  <div className="exercise-actions">
                    <button onClick={() => openExerciseForm(item)}>
                      შეცვლა
                    </button>
                    <button onClick={() => deleteExercise(item.id)}>
                      წაშლა
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {filteredExercises.length === 0 && (
              <div className="empty">შესაბამისი სავარჯიშო ვერ მოიძებნა.</div>
            )}
          </section>
        )}

        {/* კვების კონტროლის გვერდი */}
        {page === "კვება" && (
          <section className="nutrition-page">
            <div className="nutrition-banner">
              <div>
                <span className="eyebrow">კვების კონტროლი</span>
                <h2>იკვებე სწორად, მიაღწიე მიზანს! 🍎</h2>
                <p>აკონტროლე ყოველდღიური კალორიები და მაკროელემენტები.</p>
              </div>
              <div className="nutrition-banner-icon">🥑</div>
            </div>

            <div className="nutrition-calories panel">
              <div className="panel-heading">
                <div>
                  <h3>დღიური კალორიები</h3>
                  <p>დღევანდელი მიღებული ენერგია</p>
                </div>
                <span className="nutrition-icon">🔥</span>
              </div>

              <div className="calorie-numbers">
                <strong>
                  {nutritionTotals.calories.toLocaleString("ka-GE")}
                </strong>
                <span>
                  / {Number(nutritionGoals.calories).toLocaleString("ka-GE")}{" "}
                  კკალ
                </span>
              </div>

              <div className="nutrition-progress">
                <div
                  style={{
                    width: `${nutritionPercent(
                      nutritionTotals.calories,
                      nutritionGoals.calories
                    )}%`,
                  }}
                />
              </div>

              <div className="calorie-footer">
                <span>მიღებული კალორიები</span>
                <strong>
                  {Math.max(
                    0,
                    Number(nutritionGoals.calories) - nutritionTotals.calories
                  ).toLocaleString("ka-GE")}{" "}
                  კკალ დარჩა
                </strong>
              </div>
            </div>

            <div className="macro-grid">
              {[
                {
                  key: "protein",
                  label: "ცილა",
                  value: nutritionTotals.protein,
                  color: "protein",
                  icon: "🥩",
                  unit: "გ",
                },
                {
                  key: "carbs",
                  label: "ნახშირწყლები",
                  value: nutritionTotals.carbs,
                  color: "carbs",
                  icon: "🍚",
                  unit: "გ",
                },
                {
                  key: "fats",
                  label: "ცხიმები",
                  value: nutritionTotals.fats,
                  color: "fats",
                  icon: "🥑",
                  unit: "გ",
                },
              ].map((item) => (
                <div className={`macro-card ${item.color}`} key={item.key}>
                  <div className="macro-top">
                    <span>
                      {item.icon} {item.label}
                    </span>
                    <small>
                      {item.value} / {nutritionGoals[item.key]} {item.unit}
                    </small>
                  </div>
                  <div className="nutrition-progress">
                    <div
                      style={{
                        width: `${nutritionPercent(
                          item.value,
                          nutritionGoals[item.key]
                        )}%`,
                      }}
                    />
                  </div>
                  <strong>
                    {Math.round(
                      nutritionPercent(item.value, nutritionGoals[item.key])
                    )}
                    %
                  </strong>
                  <small>დღიური მიზანი</small>
                </div>
              ))}
            </div>

            <div className="panel nutrition-settings">
              <div className="panel-heading">
                <div>
                  <h3>დღიური მიზნები</h3>
                  <p>შეცვალე კალორიებისა და მაკროელემენტების მიზნები</p>
                </div>
                <span className="nutrition-icon">⚙</span>
              </div>

              <div className="nutrition-goal-fields">
                {[
                  ["calories", "კალორიები (კკალ)"],
                  ["protein", "ცილა (გ)"],
                  ["carbs", "ნახშირწყლები (გ)"],
                  ["fats", "ცხიმები (გ)"],
                ].map(([key, label]) => (
                  <label key={key}>
                    {label}
                    <input
                      type="number"
                      min="1"
                      value={nutritionGoals[key]}
                      onChange={(event) =>
                        setNutritionGoals((previous) => ({
                          ...previous,
                          [key]: Math.max(0, Number(event.target.value)),
                        }))
                      }
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="panel food-add-panel">
              <div className="panel-heading">
                <div>
                  <h3>＋ დაამატე საკვები</h3>
                  <p>შეიყვანე მიღებული საკვების მონაცემები</p>
                </div>
              </div>

              <form className="food-form" onSubmit={addFood}>
                <label>
                  საკვების დასახელება
                  <input
                    required
                    placeholder="მაგ. ქათმის ფილე"
                    value={foodForm.name}
                    onChange={(event) =>
                      setFoodForm({
                        ...foodForm,
                        name: event.target.value,
                      })
                    }
                  />
                </label>

                <label>
                  კვების კატეგორია
                  <select
                    value={foodForm.meal}
                    onChange={(event) =>
                      setFoodForm({
                        ...foodForm,
                        meal: event.target.value,
                      })
                    }
                  >
                    <option>საუზმე</option>
                    <option>სადილი</option>
                    <option>ვახშამი</option>
                    <option>წახემსება</option>
                  </select>
                </label>

                <div className="food-number-grid">
                  <label>
                    კალორიები
                    <input
                      required
                      type="number"
                      min="0"
                      placeholder="კკალ"
                      value={foodForm.calories}
                      onChange={(event) =>
                        setFoodForm({
                          ...foodForm,
                          calories: event.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    ცილა (გ)
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={foodForm.protein}
                      onChange={(event) =>
                        setFoodForm({
                          ...foodForm,
                          protein: event.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    ნახშირწყლები (გ)
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={foodForm.carbs}
                      onChange={(event) =>
                        setFoodForm({
                          ...foodForm,
                          carbs: event.target.value,
                        })
                      }
                    />
                  </label>

                  <label>
                    ცხიმები (გ)
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={foodForm.fats}
                      onChange={(event) =>
                        setFoodForm({
                          ...foodForm,
                          fats: event.target.value,
                        })
                      }
                    />
                  </label>
                </div>

                <button className="primary-button food-submit" type="submit">
                  ＋ საკვების დამატება
                </button>
              </form>
            </div>

            <div className="panel food-history">
              <div className="panel-heading">
                <div>
                  <h3>დღევანდელი კვება</h3>
                  <p>
                    {formatDate(today())} · {todayFoods.length} ჩანაწერი
                  </p>
                </div>
                <span className="nutrition-icon">🍽</span>
              </div>

              {["საუზმე", "სადილი", "ვახშამი", "წახემსება"].map((meal) => {
                const mealFoods = todayFoods.filter(
                  (food) => food.meal === meal
                );

                return (
                  <div className="meal-section" key={meal}>
                    <div className="meal-heading">
                      <h4>{meal}</h4>
                      <span>
                        {mealFoods.reduce(
                          (sum, food) => sum + Number(food.calories || 0),
                          0
                        )}{" "}
                        კკალ
                      </span>
                    </div>

                    {mealFoods.map((food) => (
                      <div className="food-row" key={food.id}>
                        <div className="food-row-icon">🍴</div>
                        <div className="food-row-info">
                          <strong>{food.name}</strong>
                          <span>
                            ცილა {food.protein}გ · ნახშირწყლები {food.carbs}გ ·
                            ცხიმები {food.fats}გ
                          </span>
                        </div>
                        <strong className="food-calories">
                          {food.calories} კკალ
                        </strong>
                        <button
                          className="delete-button"
                          type="button"
                          onClick={() => deleteFood(food.id)}
                          title="წაშლა"
                        >
                          ×
                        </button>
                      </div>
                    ))}

                    {mealFoods.length === 0 && (
                      <p className="meal-empty">ჯერ არაფერი დაგიმატებია.</p>
                    )}
                  </div>
                );
              })}

              {todayFoods.length > 0 && (
                <div className="food-total">
                  <span>დღის ჯამი</span>
                  <strong>{nutritionTotals.calories} კკალ</strong>
                </div>
              )}
            </div>
          </section>
        )}

        {page === "პროგრესი" && (
          <section className="panel page-panel">
            <div className="panel-heading">
              <div>
                <h3>შენი პროგრესი</h3>
                <p>აკონტროლე წონის ცვლილება დროთა განმავლობაში</p>
              </div>
            </div>
            <div className="progress-cards">
              <div>
                <span>მიმდინარე წონა</span>
                <strong>{weight} კგ</strong>
              </div>
              <div>
                <span>სასურველი წონა</span>
                <strong>{goal} კგ</strong>
              </div>
              <div>
                <span>დარჩენილი</span>
                <strong>
                  {Math.max(0, targetWeight - currentWeight).toFixed(1)} კგ
                </strong>
              </div>
            </div>
            <div className="progress-track large">
              <div style={{ width: `${progress}%` }} />
            </div>
            <p className="progress-note">
              მიზნის მაჩვენებელი: {Math.round(progress)}%
            </p>

            <form className="weight-entry" onSubmit={addWeightEntry}>
              <label>
                ახალი წონა (კგ)
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  required
                  placeholder="მაგ. 66.2"
                  value={weightInput}
                  onChange={(event) => setWeightInput(event.target.value)}
                />
              </label>
              <button className="primary-button" type="submit">
                წონის შენახვა
              </button>
            </form>

            <h3 className="section-title">წონის ისტორია</h3>
            <div className="weight-chart">
              {weightHistory
                .slice(0, 10)
                .reverse()
                .map((item) => {
                  const min = Math.min(
                    ...weightHistory.map((entry) => Number(entry.weight))
                  );
                  const max = Math.max(
                    ...weightHistory.map((entry) => Number(entry.weight))
                  );
                  const range = max - min || 1;
                  const barHeight =
                    25 + ((Number(item.weight) - min) / range) * 75;
                  return (
                    <div className="weight-bar-item" key={item.id}>
                      <strong>{item.weight} კგ</strong>
                      <div className="weight-bar-track">
                        <div style={{ height: `${barHeight}%` }} />
                      </div>
                      <span>
                        {new Date(`${item.date}T12:00:00`).toLocaleDateString(
                          "ka-GE",
                          { day: "numeric", month: "short" }
                        )}
                      </span>
                    </div>
                  );
                })}
              {weightHistory.length === 0 && (
                <div className="empty">ჯერ წონის ჩანაწერი არ გაქვს.</div>
              )}
            </div>

            <div className="progress-summary">
              <span>ჩატარებული ვარჯიშები</span>
              <strong>{workouts.length}</strong>
              <span>ვარჯიშზე დახარჯული დრო</span>
              <strong>{totalMinutes} წუთი</strong>
              <span>ამ კვირის ვარჯიშები</span>
              <strong>{weeklyWorkouts.length}</strong>
            </div>
          </section>
        )}

        {page === "კალენდარი" && (
          <section className="panel page-panel">
            <div className="panel-heading">
              <div>
                <h3>ვარჯიშების კალენდარი</h3>
                <p>აირჩიე თარიღი და ნახე შენი აქტივობა</p>
              </div>
            </div>
            <label className="date-picker">
              აირჩიე თარიღი
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
              />
            </label>
            <h4 className="calendar-date">{formatDate(selectedDate)}</h4>
            {workouts
              .filter((item) => item.date === selectedDate)
              .map((item) => (
                <div className="workout-row" key={item.id}>
                  <div className="workout-icon">✦</div>
                  <div className="workout-info">
                    <strong>{item.name}</strong>
                    <span>{item.group}</span>
                  </div>
                  <div className="workout-time">{item.duration} წთ</div>
                </div>
              ))}
            {workouts.filter((item) => item.date === selectedDate).length ===
              0 && (
              <div className="empty">ამ თარიღზე ვარჯიში არ არის დაგეგმილი.</div>
            )}
            <button
              className="primary-button calendar-add"
              onClick={() => setWorkoutModal(true)}
            >
              ＋ ამ თარიღზე ვარჯიშის დამატება
            </button>
          </section>
        )}

        {page === "პროფილი" && (
          <section className="panel page-panel profile-panel">
            <div className="profile-avatar">
              {username.charAt(0).toUpperCase()}
            </div>
            <h3>ჩემი პროფილი</h3>
            <p>შეცვალე შენი პირადი ინფორმაცია და მიზნები.</p>
            <label>
              შენი სახელი
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            </label>
            <label>
              სიმაღლე (სმ)
              <input
                type="number"
                value={height}
                onChange={(event) => setHeight(event.target.value)}
              />
            </label>
            <label>
              მიმდინარე წონა (კგ)
              <input
                type="number"
                step="0.1"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
              />
            </label>
            <label>
              სასურველი წონა (კგ)
              <input
                type="number"
                step="0.1"
                value={goal}
                onChange={(event) => setGoal(event.target.value)}
              />
            </label>
            <div className="save-message">ცვლილებები ავტომატურად ინახება.</div>
          </section>
        )}
      </main>

      {workoutModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setWorkoutModal(false);
          }}
        >
          <form className="modal-window" onSubmit={addWorkout}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setWorkoutModal(false)}
            >
              ×
            </button>
            <span className="eyebrow">ახალი აქტივობა</span>
            <h2>დაამატე ვარჯიში</h2>
            <p>შეავსე ინფორმაცია სავარჯიშო სესიის შესახებ.</p>
            <label>
              ვარჯიშის დასახელება
              <input
                required
                value={workoutForm.name}
                onChange={(event) =>
                  setWorkoutForm({ ...workoutForm, name: event.target.value })
                }
                placeholder="მაგ. მკერდი და ტრიცეფსი"
              />
            </label>
            <label>
              კუნთების ჯგუფი
              <select
                value={workoutForm.group}
                onChange={(event) =>
                  setWorkoutForm({ ...workoutForm, group: event.target.value })
                }
              >
                {[
                  "მკერდი",
                  "ზურგი",
                  "მხრები",
                  "ფეხები",
                  "ხელები",
                  "პრესი",
                  "სრული სხეული",
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <div className="modal-fields">
              <label>
                ხანგრძლივობა (წუთი)
                <input
                  type="number"
                  min="1"
                  value={workoutForm.duration}
                  onChange={(event) =>
                    setWorkoutForm({
                      ...workoutForm,
                      duration: event.target.value,
                    })
                  }
                />
              </label>
              <label>
                სავარჯიშოების რაოდენობა
                <input
                  type="number"
                  min="0"
                  value={workoutForm.exercises}
                  onChange={(event) =>
                    setWorkoutForm({
                      ...workoutForm,
                      exercises: event.target.value,
                    })
                  }
                />
              </label>
            </div>
            <label>
              ვარჯიშის თარიღი
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
              />
            </label>
            <button className="primary-button save-button" type="submit">
              ვარჯიშის შენახვა
            </button>
          </form>
        </div>
      )}

      {exerciseModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setExerciseModal(false);
          }}
        >
          <form className="modal-window" onSubmit={saveExercise}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setExerciseModal(false)}
            >
              ×
            </button>
            <span className="eyebrow">სავარჯიშოების ბიბლიოთეკა</span>
            <h2>{editingExercise ? "სავარჯიშოს შეცვლა" : "ახალი სავარჯიშო"}</h2>
            <label>
              სავარჯიშოს სახელი
              <input
                required
                value={exerciseForm.name}
                onChange={(event) =>
                  setExerciseForm({ ...exerciseForm, name: event.target.value })
                }
                placeholder="მაგ. ჰანტელების ჟიმი"
              />
            </label>
            <label>
              კუნთების ჯგუფი
              <select
                value={exerciseForm.muscle}
                onChange={(event) =>
                  setExerciseForm({
                    ...exerciseForm,
                    muscle: event.target.value,
                  })
                }
              >
                {[
                  "მკერდი",
                  "ზურგი",
                  "მხრები",
                  "ფეხები",
                  "ხელები",
                  "პრესი",
                  "სხვა",
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <div className="modal-fields">
              <label>
                სეტების რაოდენობა
                <input
                  type="number"
                  min="1"
                  value={exerciseForm.sets}
                  onChange={(event) =>
                    setExerciseForm({
                      ...exerciseForm,
                      sets: event.target.value,
                    })
                  }
                />
              </label>
              <label>
                გამეორებები
                <input
                  type="number"
                  min="1"
                  value={exerciseForm.reps}
                  onChange={(event) =>
                    setExerciseForm({
                      ...exerciseForm,
                      reps: event.target.value,
                    })
                  }
                />
              </label>
            </div>
            <button className="primary-button save-button" type="submit">
              შენახვა
            </button>
          </form>
        </div>
      )}

      {session && (
        <div className="modal-backdrop session-backdrop">
          <section className="session-window">
            <button className="modal-close" onClick={() => setSession(null)}>
              ×
            </button>
            <span className="eyebrow">მიმდინარე ვარჯიში</span>
            <h2>{session.name}</h2>
            <div className="session-clock">{formatTime(elapsed)}</div>
            <p className="session-caption">ვარჯიშის გასული დრო</p>
            <div className="session-stats">
              <div>
                <span>შესრულებული სეტები</span>
                <strong>{session.completedSets}</strong>
              </div>
              <div>
                <span>სავარჯიშოების რაოდენობა</span>
                <strong>{session.exercises}</strong>
              </div>
            </div>
            <div className="set-controls">
              <button onClick={() => changeSet(-1)}>−</button>
              <span>სეტების აღრიცხვა</span>
              <button onClick={() => changeSet(1)}>＋</button>
            </div>
            <div className="rest-box">
              <span>დასვენების ტაიმერი</span>
              <strong>{formatTime(restSeconds)}</strong>
              <div className="rest-buttons">
                <button
                  onClick={() => {
                    setRestSeconds(60);
                    setRestActive(true);
                  }}
                >
                  60 წამი
                </button>
                <button
                  onClick={() => {
                    setRestSeconds(90);
                    setRestActive(true);
                  }}
                >
                  90 წამი
                </button>
                <button
                  onClick={() => {
                    setRestSeconds(120);
                    setRestActive(true);
                  }}
                >
                  2 წუთი
                </button>
                <button
                  onClick={() => {
                    setRestActive(false);
                    setRestSeconds(0);
                  }}
                >
                  გაჩერება
                </button>
              </div>
            </div>
            <button
              className="primary-button finish-button"
              onClick={finishWorkout}
            >
              ვარჯიშის დასრულება და შენახვა
            </button>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
