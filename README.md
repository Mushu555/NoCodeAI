<<<<<<< HEAD
# LowCodeAI
=======
# LowCodeAI

A modern, responsive Low-Code/No-Code AI Platform for building, training, and evaluating machine learning models without coding.

## Features

- **Dashboard**: Overview of projects, models, and performance metrics
- **Project Management**: Create and manage ML projects
- **Dataset Upload**: Upload and preview datasets (CSV, Excel, JSON)
- **Data Preprocessing**: Clean and prepare data with visual tools
- **Model Training**: Train models with various algorithms
- **AutoML**: One-click automated machine learning
- **Model Evaluation**: Comprehensive model performance analysis
- **Feature Importance**: Visualize and analyze feature contributions
- **Model Deployment**: Deploy models as APIs
- **Reports**: Generate and download detailed reports
- **Settings**: User profile and platform configuration
- **Dark/Light Mode**: Theme switching support

## Tech Stack

- **Frontend**: Next.js 15, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Charts**: Recharts
- **Icons**: Lucide React
- **Theme**: next-themes
- **Notifications**: react-hot-toast

## Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/                 # Next.js App Router pages
│   ├── layout.tsx      # Root layout with theme provider
│   ├── page.tsx        # Dashboard page
│   ├── projects/       # Project management
│   ├── dataset-upload/ # Dataset upload
│   ├── data-preprocessing/ # Data preprocessing
│   ├── model-training/ # Model training
│   ├── automl/         # AutoML
│   ├── model-evaluation/ # Model evaluation
│   ├── feature-importance/ # Feature importance
│   ├── deploy-model/   # Model deployment
│   ├── reports/        # Reports
│   ├── settings/       # Settings
│   └── help/           # Help & documentation
├── components/         # Reusable components
│   ├── Layout.tsx     # Main layout with sidebar and navbar
│   ├── Sidebar.tsx    # Collapsible navigation sidebar
│   ├── Navbar.tsx     # Top navigation bar
│   └── Dashboard.tsx  # Dashboard component
└── app/
    └── globals.css     # Global styles and theme
```

## Usage

1. **Upload Dataset**: Start by uploading your dataset in supported formats
2. **Preprocess Data**: Clean and prepare your data using visual tools
3. **Train Model**: Choose an algorithm and train your model
4. **Evaluate**: Analyze model performance with metrics and charts
5. **Deploy**: Deploy your model as a REST API

## Contributing

This is a final year B.Tech project. Contributions are welcome for improvements and bug fixes.

## License

MIT License
>>>>>>> f52e2a1 (Frontend is done)
