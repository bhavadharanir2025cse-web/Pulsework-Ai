import { useState } from "react";
import api from "../../api";

const AISummaryForm = () => {
  const [description, setDescription] = useState("");
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult("");

    try {
      const response = await api.post("/api/ai/analysis", {
        description,
        prompt,
      });
      setResult(
        response.data.result || response.data.summary || response.data.analysis || ""
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.details ||
          requestError.response?.data?.error ||
          "Unable to generate a result. Check the backend connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mb-6 rounded-xl border bg-white p-5 shadow">
      <h2 className="mb-1 text-xl font-bold">AI Description Summary</h2>
      <p className="mb-4 text-sm text-gray-600">
        Enter a description and optional custom instructions for Gemini.
      </p>

      <form onSubmit={handleSubmit} className="space-y-3">
        <label htmlFor="ai-description" className="block font-medium">
          Description
        </label>
        <textarea
          id="ai-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Enter the text you want summarized"
          className="w-full rounded border p-3"
          rows="4"
          required
        />

        <label htmlFor="ai-prompt" className="block font-medium">
          Custom prompt
        </label>
        <textarea
          id="ai-prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Add any specific instructions (optional)"
          className="w-full rounded border p-3"
          rows="2"
        />

        <button
          type="submit"
          disabled={loading || !description.trim()}
          className="rounded-lg bg-violet-700 px-5 py-3 text-white transition-colors hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Generating..." : "Send to Gemini"}
        </button>
      </form>

      {error && (
        <p className="mt-4 text-red-600" role="alert">
          {error}
        </p>
      )}
      {result && (
        <div className="mt-4 rounded-lg bg-violet-50 p-4" aria-live="polite">
          <h3 className="mb-2 font-semibold">Gemini result</h3>
          <p className="whitespace-pre-wrap">{result}</p>
        </div>
      )}
    </section>
  );
};

export default AISummaryForm;
