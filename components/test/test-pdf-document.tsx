import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

interface Question {
  question: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
}

interface TestPaperPDFProps {
  topic: string;
  questions: Question[];
  questionsCount: number;
  timeLimit: number; // in seconds
}

const styles = StyleSheet.create({
  page: {
    paddingBottom: 45,
    fontFamily: "Helvetica",
    fontSize: 9,
    lineHeight: 1.4,
    color: "#333333",
  },
  headerBanner: {
    backgroundColor: "#007a55", // Primary theme color
    paddingVertical: 18,
    paddingHorizontal: 25,
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: "Helvetica-Bold",
    color: "#ffffff",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: 9,
    color: "#a7f3d0", // Light mint green tint
    marginTop: 4,
  },
  metaStrip: {
    backgroundColor: "#10b981", // Emerald accent color
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    paddingHorizontal: 25,
  },
  metaText: {
    color: "#ffffff",
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
  },
  instructionsBox: {
    marginHorizontal: 25,
    marginVertical: 15,
    padding: 10,
    backgroundColor: "#f0fdf4", // Light mint green background
    borderLeftWidth: 4,
    borderLeftColor: "#007a55", // Green primary accent border
    borderLeftStyle: "solid",
  },
  instructionsTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#064e3b",
    marginBottom: 4,
    textTransform: "uppercase",
  },
  instructionBullet: {
    flexDirection: "row",
    marginTop: 3,
  },
  instructionDot: {
    color: "#064e3b",
    marginRight: 5,
    fontSize: 9,
  },
  instructionText: {
    color: "#0f5132",
    fontSize: 8,
    flex: 1,
  },
  questionBlock: {
    marginHorizontal: 25,
    marginVertical: 8,
  },
  questionText: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#111827",
    marginBottom: 5,
  },
  optionRow: {
    flexDirection: "row",
    marginBottom: 3,
  },
  optionCol: {
    flex: 1,
    flexDirection: "row",
    paddingRight: 10,
  },
  optionText: {
    fontSize: 8,
    color: "#374151",
  },
  sectionHeader: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    color: "#007a55",
    marginTop: 22,
    marginBottom: 10,
    marginHorizontal: 25,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    paddingBottom: 4,
    textTransform: "uppercase",
  },
  // Answer Key Styles
  tableContainer: {
    marginHorizontal: 25,
    marginBottom: 15,
  },
  tableRow: {
    flexDirection: "row",
  },
  tableHeaderCell: {
    backgroundColor: "#007a55",
    flex: 1,
    borderWidth: 0.5,
    borderColor: "#ffffff",
    paddingVertical: 4,
    textAlign: "center",
    color: "#ffffff",
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
  },
  tableDataCell: {
    backgroundColor: "#f9fafb",
    flex: 1,
    borderWidth: 0.5,
    borderColor: "#e5e7eb",
    paddingVertical: 5,
    textAlign: "center",
    color: "#1f2937",
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
  },
  // Solutions Styles
  solutionBlock: {
    marginHorizontal: 25,
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: "#f3f4f6",
  },
  solutionTitle: {
    fontSize: 9,
    fontFamily: "Helvetica-Bold",
    color: "#1f2937",
    marginBottom: 3,
  },
  badgeContainer: {
    backgroundColor: "#fffbeb",
    borderColor: "#fde68a",
    borderWidth: 0.5,
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 2,
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  badgeText: {
    fontSize: 7.5,
    fontFamily: "Helvetica-Bold",
    color: "#b45309",
  },
  rationaleText: {
    fontSize: 8,
    color: "#4b5563",
    lineHeight: 1.4,
  },
  // Footer
  footerContainer: {
    position: "absolute",
    bottom: 15,
    left: 25,
    right: 25,
    borderTopWidth: 0.5,
    borderTopColor: "#e5e7eb",
    paddingTop: 5,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: {
    fontSize: 7.5,
    color: "#9ca3af",
  },
});

export default function TestPaperPDF({ topic, questions, questionsCount, timeLimit }: TestPaperPDFProps) {
  // Split questions into chunks of 10 for the Answer Key grid
  const chunks: number[][] = [];
  for (let i = 0; i < questions.length; i += 10) {
    const chunk = [];
    for (let j = i; j < Math.min(i + 10, questions.length); j++) {
      chunk.push(j);
    }
    chunks.push(chunk);
  }

  const minsLimit = Math.round(timeLimit / 60);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header Title Banner */}
        <View style={styles.headerBanner}>
          <Text style={styles.headerTitle}>AIIMS NURSING OFFICER EXAMINATION</Text>
          <Text style={styles.headerSubtitle}>High-Yield Multiple Choice Questions: {topic}</Text>
        </View>

        {/* Header Metadata Strip */}
        <View style={styles.metaStrip}>
          <Text style={styles.metaText}>Total Questions: {questionsCount}</Text>
          <Text style={styles.metaText}>Max Marks: {questionsCount}</Text>
          <Text style={styles.metaText}>Time Allowed: {minsLimit} Mins</Text>
        </View>

        {/* Important Candidate Instructions */}
        <View style={styles.instructionsBox}>
          <Text style={styles.instructionsTitle}>Important Candidate Instructions</Text>
          <View style={styles.instructionBullet}>
            <Text style={styles.instructionDot}>•</Text>
            <Text style={styles.instructionText}>
              This question bank contains exactly {questionsCount} target multiple-choice questions curated explicitly for the AIIMS NORCET standard.
            </Text>
          </View>
          <View style={styles.instructionBullet}>
            <Text style={styles.instructionDot}>•</Text>
            <Text style={styles.instructionText}>
              Each question carries equal marks. There is a negative marking of 0.5 marks for each wrong answer in this practice test (1/3 to 1/4 marks in the actual exam grid).
            </Text>
          </View>
          <View style={styles.instructionBullet}>
            <Text style={styles.instructionDot}>•</Text>
            <Text style={styles.instructionText}>
              Detailed answer keys along with comprehensive conceptual rationales are appended at the final section of this document.
            </Text>
          </View>
        </View>

        {/* Questions list */}
        {questions.map((q, idx) => (
          <View key={idx} style={styles.questionBlock} wrap={false}>
            <Text style={styles.questionText}>
              Q{idx + 1}. {q.question}
            </Text>
            <View style={styles.optionRow}>
              <View style={styles.optionCol}>
                <Text style={styles.optionText}>A) {q.options[0]}</Text>
              </View>
              <View style={styles.optionCol}>
                <Text style={styles.optionText}>B) {q.options[1]}</Text>
              </View>
            </View>
            <View style={styles.optionRow}>
              <View style={styles.optionCol}>
                <Text style={styles.optionText}>C) {q.options[2]}</Text>
              </View>
              <View style={styles.optionCol}>
                <Text style={styles.optionText}>D) {q.options[3]}</Text>
              </View>
            </View>
          </View>
        ))}

        {/* Page Footer */}
        <View style={styles.footerContainer} fixed>
          <Text style={styles.footerText}>
            AIIMS Nursing Officer Preparation Series - {topic}
          </Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>

      {/* Answer Key & Rationale Page */}
      <Page size="A4" style={styles.page}>
        <View style={styles.headerBanner}>
          <Text style={styles.headerTitle}>AIIMS NURSING OFFICER EXAMINATION</Text>
          <Text style={styles.headerSubtitle}>Solutions & Answer Keys: {topic}</Text>
        </View>

        {/* Section: Official Answer Key */}
        <Text style={styles.sectionHeader}>Official Answer Key</Text>
        <View style={styles.tableContainer}>
          {chunks.map((chunk, chunkIdx) => (
            <View key={chunkIdx} style={{ marginBottom: 8 }} wrap={false}>
              <View style={styles.tableRow}>
                {chunk.map((qIdx) => (
                  <Text key={qIdx} style={styles.tableHeaderCell}>
                    Q.{qIdx + 1}
                  </Text>
                ))}
              </View>
              <View style={styles.tableRow}>
                {chunk.map((qIdx) => {
                  const correctIdx = questions[qIdx].correctAnswerIndex;
                  const letter = String.fromCharCode(65 + correctIdx);
                  return (
                    <Text key={qIdx} style={styles.tableDataCell}>
                      {letter}
                    </Text>
                  );
                })}
              </View>
            </View>
          ))}
        </View>

        {/* Section: Detailed Rationales */}
        <Text style={styles.sectionHeader}>Detailed Rationales & Solutions</Text>
        {questions.map((q, idx) => (
          <View key={idx} style={styles.solutionBlock} wrap={false}>
            <Text style={styles.solutionTitle}>Question {idx + 1}: Response Summary</Text>
            <View style={styles.badgeContainer}>
              <Text style={styles.badgeText}>
                Correct Answer: {String.fromCharCode(65 + q.correctAnswerIndex)}
              </Text>
            </View>
            <Text style={styles.rationaleText}>
              <Text style={{ fontFamily: "Helvetica-Bold" }}>Rationale: </Text>
              {q.explanation}
            </Text>
          </View>
        ))}

        {/* Page Footer */}
        <View style={styles.footerContainer} fixed>
          <Text style={styles.footerText}>
            AIIMS Nursing Officer Preparation Series - {topic}
          </Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  );
}
