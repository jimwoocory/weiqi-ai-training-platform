// 围棋练习题目数据库
import { Question, QuestionCategory, QuestionDifficulty } from '../types/practice'

// 题目分类定义
export const QUESTION_CATEGORIES: QuestionCategory[] = [
  {
    id: 'life_death',
    name: '死活题',
    description: '判断棋子的死活状态，学习基本的生存技巧',
    icon: '⚫',
    color: '#FF6B6B',
    questionCount: 1, // 实际有1道题目
    difficulty: ['beginner', 'intermediate', 'advanced']
  },
  {
    id: 'tesuji',
    name: '手筋题',
    description: '学习巧妙的战术手段和局部技巧',
    icon: '⚡',
    color: '#4ECDC4',
    questionCount: 1, // 实际有1道题目
    difficulty: ['beginner', 'intermediate', 'advanced', 'expert']
  },
  {
    id: 'joseki',
    name: '定式题',
    description: '掌握角部的标准下法和变化',
    icon: '📐',
    color: '#45B7D1',
    questionCount: 1, // 实际有1道题目
    difficulty: ['intermediate', 'advanced', 'expert']
  },
  {
    id: 'endgame',
    name: '官子题',
    description: '学习收官阶段的价值计算和技巧',
    icon: '🎯',
    color: '#96CEB4',
    questionCount: 1, // 实际有1道题目
    difficulty: ['intermediate', 'advanced', 'expert']
  },
  {
    id: 'opening',
    name: '布局题',
    description: '理解开局的基本原理和常见套路',
    icon: '🌟',
    color: '#FFEAA7',
    questionCount: 1, // 实际有1道题目
    difficulty: ['beginner', 'intermediate', 'advanced']
  },
  {
    id: 'capture',
    name: '吃子题',
    description: '练习各种吃子技巧和逃跑方法',
    icon: '🎪',
    color: '#DDA0DD',
    questionCount: 1, // 实际有1道题目
    difficulty: ['beginner', 'intermediate']
  }
]

// 示例题目数据
export const SAMPLE_QUESTIONS: Question[] = [
  // 死活题 - 初级
  {
    id: 'ld_001',
    category: 'life_death',
    difficulty: 'beginner',
    title: '基础死活 - 直三',
    description: '黑棋如何做活？',
    boardSize: 9,
    initialPosition: [
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 2, 2, 2, 0, 0, 0],
      [0, 0, 0, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0]
    ],
    correctAnswers: [
      { x: 2, y: 4, color: 'black' },
      { x: 6, y: 4, color: 'black' }
    ],
    hints: [
      '黑棋需要做眼才能活',
      '在两端各做一个眼',
      '点击棋盘两端的空点'
    ],
    explanation: '直三做活的基本方法是在两端各做一个眼，形成两眼活棋。',
    points: 10,
    timeLimit: 60,
    tags: ['基础', '做活', '直三']
  },
  
  // 手筋题 - 初级
  {
    id: 'ts_001',
    category: 'tesuji',
    difficulty: 'beginner',
    title: '基础手筋 - 扑',
    description: '黑棋如何吃掉白棋？',
    boardSize: 9,
    initialPosition: [
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0, 0],
      [0, 0, 1, 2, 1, 0, 0, 0, 0],
      [0, 0, 0, 1, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0]
    ],
    correctAnswers: [
      { x: 3, y: 2, color: 'black' }
    ],
    hints: [
      '白棋只有一口气了',
      '黑棋可以直接吃掉白棋',
      '在白棋的最后一口气上下子'
    ],
    explanation: '当对方棋子只剩一口气时，可以直接"扑"上去吃掉。',
    points: 15,
    timeLimit: 45,
    tags: ['手筋', '扑', '吃子']
  },

  // 定式题 - 中级
  {
    id: 'js_001',
    category: 'joseki',
    difficulty: 'intermediate',
    title: '星位定式 - 小飞挂',
    description: '白棋小飞挂后，黑棋的最佳应对？',
    boardSize: 19,
    initialPosition: Array(19).fill(null).map((_, y) => 
      Array(19).fill(0).map((_, x) => {
        if (x === 3 && y === 3) return 1 // 黑星位
        if (x === 5 && y === 2) return 2 // 白小飞挂
        return 0
      })
    ),
    correctAnswers: [
      { x: 2, y: 5, color: 'black' }, // 一间夹
      { x: 6, y: 4, color: 'black' }, // 尖顶
      { x: 2, y: 4, color: 'black' }  // 大飞
    ],
    hints: [
      '可以选择夹击、尖顶或大飞',
      '夹击比较积极',
      '尖顶比较稳健'
    ],
    explanation: '面对小飞挂，黑棋有多种选择：一间夹、尖顶、大飞等，要根据全局情况选择。',
    points: 25,
    timeLimit: 120,
    tags: ['定式', '星位', '小飞挂']
  },

  // 吃子题 - 初级
  {
    id: 'cp_001',
    category: 'capture',
    difficulty: 'beginner',
    title: '基础吃子 - 门吃',
    description: '黑棋如何吃掉白棋？',
    boardSize: 9,
    initialPosition: [
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 1, 0, 1, 0, 0, 0],
      [0, 0, 0, 0, 2, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0]
    ],
    correctAnswers: [
      { x: 4, y: 4, color: 'black' }
    ],
    hints: [
      '白棋被两个黑子夹住了',
      '在白棋下方下子可以吃掉它',
      '这叫做"门吃"'
    ],
    explanation: '门吃是最基本的吃子方法，用两个子夹住对方一个子，然后封住出路。',
    points: 10,
    timeLimit: 30,
    tags: ['吃子', '门吃', '基础']
  },

  // 布局题 - 初级
  {
    id: 'op_001',
    category: 'opening',
    difficulty: 'beginner',
    title: '开局要点 - 金角银边',
    description: '开局阶段，哪里最重要？',
    boardSize: 19,
    initialPosition: Array(19).fill(null).map(() => Array(19).fill(0)),
    correctAnswers: [
      { x: 3, y: 3, color: 'black' },   // 星位
      { x: 15, y: 3, color: 'black' },  // 星位
      { x: 3, y: 15, color: 'black' },  // 星位
      { x: 15, y: 15, color: 'black' }  // 星位
    ],
    hints: [
      '金角银边草肚皮',
      '角部最有价值',
      '在星位或三三占角'
    ],
    explanation: '开局阶段角部最重要，因为角部容易做活且价值最大。常见的占角点有星位和三三。',
    points: 20,
    timeLimit: 90,
    tags: ['布局', '占角', '星位']
  },

  // 官子题 - 中级
  {
    id: 'eg_001',
    category: 'endgame',
    difficulty: 'intermediate',
    title: '官子计算 - 先手官子',
    description: '计算这个官子的价值',
    boardSize: 9,
    initialPosition: [
      [1, 1, 1, 2, 2, 2, 0, 0, 0],
      [0, 0, 1, 2, 0, 2, 0, 0, 0],
      [0, 0, 1, 2, 0, 2, 0, 0, 0],
      [0, 0, 1, 2, 2, 2, 0, 0, 0],
      [0, 0, 1, 1, 1, 1, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0]
    ],
    correctAnswers: [
      { x: 4, y: 1, color: 'black' }
    ],
    hints: [
      '这是一个先手官子',
      '黑棋下后白棋必须应',
      '计算双方的得失'
    ],
    explanation: '这是一个2目的先手官子。黑棋下后白棋必须应，否则损失更大。',
    points: 30,
    timeLimit: 180,
    tags: ['官子', '先手', '计算']
  }
]

// 根据分类和难度获取题目
export function getQuestionsByCategory(categoryId: string, difficulty?: QuestionDifficulty): Question[] {
  return SAMPLE_QUESTIONS.filter(q => {
    const matchCategory = q.category === categoryId
    const matchDifficulty = !difficulty || q.difficulty === difficulty
    return matchCategory && matchDifficulty
  })
}

// 根据难度获取题目
export function getQuestionsByDifficulty(difficulty: QuestionDifficulty): Question[] {
  return SAMPLE_QUESTIONS.filter(q => q.difficulty === difficulty)
}

// 获取随机题目（支持多个参数）
export function getRandomQuestions(
  count: number, 
  minDifficulty?: QuestionDifficulty, 
  maxDifficulty?: QuestionDifficulty, 
  types?: string[]
): Question[] {
  let questions = [...SAMPLE_QUESTIONS]
  
  // 按难度范围筛选
  if (minDifficulty || maxDifficulty) {
    const difficultyOrder: QuestionDifficulty[] = ['beginner', 'intermediate', 'advanced', 'expert']
    const minIndex = minDifficulty ? difficultyOrder.indexOf(minDifficulty) : 0
    const maxIndex = maxDifficulty ? difficultyOrder.indexOf(maxDifficulty) : difficultyOrder.length - 1
    
    questions = questions.filter(q => {
      const qIndex = difficultyOrder.indexOf(q.difficulty)
      return qIndex >= minIndex && qIndex <= maxIndex
    })
  }
  
  // 按类型筛选
  if (types && types.length > 0) {
    questions = questions.filter(q => types.includes(q.category))
  }
  
  // 随机打乱并取前count个
  const shuffled = questions.sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

// 根据ID获取题目
export function getQuestionById(id: string): Question | undefined {
  return SAMPLE_QUESTIONS.find(q => q.id === id)
}

// 获取所有题目
export function getAllQuestions(): Question[] {
  return [...SAMPLE_QUESTIONS]
}

// 获取分类统计信息
export function getCategoryStats(categoryId: string) {
  const questions = getQuestionsByCategory(categoryId)
  const difficulties = ['beginner', 'intermediate', 'advanced', 'expert'] as QuestionDifficulty[]
  
  return {
    total: questions.length,
    byDifficulty: difficulties.reduce((acc, diff) => {
      acc[diff] = questions.filter(q => q.difficulty === diff).length
      return acc
    }, {} as Record<QuestionDifficulty, number>)
  }
}