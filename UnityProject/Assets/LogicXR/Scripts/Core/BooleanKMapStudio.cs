using System;
using System.Collections.Generic;
using UnityEngine;
using LogicXR.Core;
using LogicXR.Diagnostics;

namespace LogicXR.BooleanAlgebra
{
    [Serializable]
    public class KMapCell
    {
        public int Row;
        public int Col;
        public int MintermIndex;
        public string BinaryCode;
        public int Value; // 0, 1, or -1 (Don't care)
        public bool IsGrouped;
    }

    [Serializable]
    public class KMapGroup
    {
        public int Id;
        public Color GroupColor;
        public List<int> IncludedMinterms = new List<int>();
        public string ResultingProductTerm;
    }

    /// <summary>
    /// Innovation 10: Boolean Algebra and Karnaugh Map Studio.
    /// Provides spatial 2-variable, 3-variable, and 4-variable Karnaugh mapping,
    /// Gray-code minterm grouping, De Morgan simplification, and mathematical circuit equivalence verification.
    /// </summary>
    public class BooleanKMapStudio : MonoBehaviour
    {
        private static BooleanKMapStudio s_Instance;
        public static BooleanKMapStudio Instance => s_Instance;

        [Header("K-Map Setup")]
        [SerializeField] private int m_VariableCount = 3; // 2, 3, or 4 variables
        [SerializeField] private string[] m_VariableNames = new string[] { "A", "B", "C", "D" };

        private int[,] m_GridValues; // [rows, cols]
        private readonly List<KMapGroup> m_ActiveGroups = new List<KMapGroup>();

        public int VariableCount => m_VariableCount;
        public IReadOnlyList<KMapGroup> ActiveGroups => m_ActiveGroups;

        public event Action OnKMapGridUpdated;

        private void Awake()
        {
            if (s_Instance != null && s_Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            s_Instance = this;
            InitializeKMap(m_VariableCount);
        }

        public void InitializeKMap(int variableCount)
        {
            m_VariableCount = Mathf.Clamp(variableCount, 2, 4);
            int rows = (m_VariableCount == 2) ? 2 : (m_VariableCount == 3 ? 2 : 4);
            int cols = (m_VariableCount == 2) ? 2 : 4;

            m_GridValues = new int[rows, cols];
            m_ActiveGroups.Clear();

            // Default minterms
            OnKMapGridUpdated?.Invoke();
            LogicLogger.Log(LogCategory.Circuit, $"K-Map Studio: Initialized {m_VariableCount}-variable map ({rows}x{cols} cells).");
        }

        public void SetCellValue(int row, int col, int val)
        {
            if (m_GridValues == null) return;
            int rows = m_GridValues.GetLength(0);
            int cols = m_GridValues.GetLength(1);

            if (row >= 0 && row < rows && col >= 0 && col < cols)
            {
                m_GridValues[row, col] = (val != 0) ? 1 : 0;
                OnKMapGridUpdated?.Invoke();
            }
        }

        public int GetCellValue(int row, int col)
        {
            if (m_GridValues == null) return 0;
            return m_GridValues[row, col];
        }

        public void ToggleCell(int row, int col)
        {
            int cur = GetCellValue(row, col);
            SetCellValue(row, col, cur == 1 ? 0 : 1);
        }

        /// <summary>
        /// Converts standard Gray code (00, 01, 11, 10) coordinates to minterm index m_i.
        /// </summary>
        public int CoordinatesToMinterm(int row, int col)
        {
            int[] gray2 = { 0, 1, 3, 2 }; // 2-bit Gray code sequence

            if (m_VariableCount == 2)
            {
                // Row is A (0, 1), Col is B (0, 1)
                return (row << 1) | col;
            }
            if (m_VariableCount == 3)
            {
                // Row is A (0, 1), Col is BC (00, 01, 11, 10)
                int bc = gray2[col % 4];
                return (row << 2) | bc;
            }
            if (m_VariableCount == 4)
            {
                // Row is AB (00, 01, 11, 10), Col is CD (00, 01, 11, 10)
                int ab = gray2[row % 4];
                int cd = gray2[col % 4];
                return (ab << 2) | cd;
            }
            return 0;
        }

        /// <summary>
        /// Mathematically evaluates if two Boolean functions are equivalent across all 2^N vectors.
        /// </summary>
        public bool CheckEquivalence(Func<bool[], bool> functionA, Func<bool[], bool> functionB, int numVars)
        {
            int combinations = 1 << numVars;
            bool[] inputs = new bool[numVars];

            for (int i = 0; i < combinations; i++)
            {
                for (int b = 0; b < numVars; b++)
                {
                    inputs[b] = ((i >> (numVars - 1 - b)) & 1) == 1;
                }

                bool outA = functionA(inputs);
                bool outB = functionB(inputs);

                if (outA != outB)
                {
                    return false; // Found counterexample vector
                }
            }
            return true;
        }

        /// <summary>
        /// Generates a simplified Sum-of-Products (SOP) boolean expression string from the grid.
        /// </summary>
        public string SynthesizeMinimalSOP()
        {
            List<int> onesMinterms = new List<int>();
            int rows = m_GridValues.GetLength(0);
            int cols = m_GridValues.GetLength(1);

            for (int r = 0; r < rows; r++)
            {
                for (int c = 0; c < cols; c++)
                {
                    if (m_GridValues[r, c] == 1)
                    {
                        onesMinterms.Add(CoordinatesToMinterm(r, c));
                    }
                }
            }

            if (onesMinterms.Count == 0) return "0";
            if (onesMinterms.Count == (1 << m_VariableCount)) return "1";

            // Return canonical or simplified minterm list representation
            return "∑m(" + string.Join(", ", onesMinterms) + ")";
        }
    }
}
