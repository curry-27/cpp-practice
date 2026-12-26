// C / C++ & Visual Studio 口袋速查手册数据
window.CPP_CHEATSHEET = [
  {
    id: 'cs_vs_errors',
    tag: 'vs',
    title: 'Visual Studio 常见红色报错码速查',
    badge: '写作业救命',
    items: [
      {
        title: 'C4996：scanf / strcpy 不安全报错',
        desc: 'VS 默认禁用传统 C 输入函数。在文件【第一行】加上宏定义即可（或改用 cin）。',
        code: `#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>`
      },
      {
        title: 'LNK2019：无法解析的外部符号',
        desc: '含义：你声明并调用了函数，但链接器找不到函数体。检查：① 函数名/参数拼写是否和 .h 完全一致；② .cpp 是否已加入项目源文件列表；③ 是不是忘了写实现。',
        code: `// 检查 .h 声明与 .cpp 定义的【函数名、参数类型、const】是否逐字一致`
      },
      {
        title: 'LNK2005：符号已在 xxx.obj 中定义',
        desc: '含义：同一个非 inline 函数体或全局变量定义被多个 .cpp 包含了。解决：.h 只留声明，实现放到 .cpp（或给短函数加 inline）。',
        code: `// config.h（正确写法）
#pragma once
extern int g_score;      // 只声明
inline int sq(int x) { return x * x; } // 内联允许放 .h`
      },
      {
        title: '0xC0000005：写入/读取访问权限冲突',
        desc: '最常见三大元凶：① scanf 漏了 &；② 空指针/野指针解引用；③ 数组下标越界或修改字符串字面量 char* s = "abc"。',
        code: `// 看到 0xC0000005，立刻按 F5 调试看停在哪一行，鼠标悬停检查指针是不是 0x00000000`
      },
      {
        title: '控制台打印“烫烫烫”或“屯屯屯”',
        desc: 'VS Debug 模式下：0xCC（烫）= 栈上局部数组未初始化 / 字符串漏了 \\0；0xCD（屯）= 堆上 new 出来的内存未初始化。',
        code: `char s[6] = "hello"; // 留出末尾 '\\0' 位置
int a[10] = {0};     // 局部数组记得清零`
      }
    ]
  },
  {
    id: 'cs_pointer_const',
    tag: 'pointer',
    title: '指针、const 与函数指针一眼分清',
    badge: '期末高频',
    items: [
      {
        title: 'const 与指针：左定值，右定向',
        desc: '看 const 在星号 * 的左边还是右边。',
        code: `const int *p = &a;       // 左定值：不能 *p = 1，可以 p = &b
int * const q = &a;      // 右定向：可以 *q = 1，不能 q = &b
const int * const r = &a;// 值和指向都不能改`
      },
      {
        title: '*p++、(*p)++、*++p 三兄弟',
        desc: '后缀 ++ 优先级高于 *，但返回自增前旧值。',
        code: `*p++    // 先取 *p 的值，再把指针 p 往后移 1 格
(*p)++  // 指针不动，把 p 指向的那个元素的值 +1
*++p    // 先把指针 p 往后移 1 格，再取新位置的值`
      },
      {
        title: '指针数组 vs 数组指针 vs 函数指针',
        desc: '先看变量名旁边有没有括号！',
        code: `int *a[3];               // 指针数组：装了 3 个 int* 的数组
int (*p)[3];             // 数组指针：指向“3个int数组”的指针（接二维数组行）
int (*fp)(int, int);     // 函数指针：指向接收俩 int 返回 int 的函数`
      }
    ]
  },
  {
    id: 'cs_multifile',
    tag: 'multifile',
    title: 'VS 多文件编写标准模板（可直接抄）',
    badge: '工程规范',
    items: [
      {
        title: '第 1 步：头文件 student.h（放类型和声明）',
        desc: '第一行永远写 #pragma once，绝不写 using namespace std;，绝不放普通函数体和普通全局变量定义。',
        code: `#pragma once
#include <string>

struct Student {
    int id;
    std::string name;
    double score;
};

extern int g_studentCount;            // 全局变量声明
void printStudent(const Student& s);  // 函数声明`
      },
      {
        title: '第 2 步：实现文件 student.cpp（放实体定义）',
        desc: '先包含自己的 .h，让编译器帮你校验声明和定义一不一致。',
        code: `#include "student.h"
#include <iostream>

int g_studentCount = 0; // 全局变量唯一定义

void printStudent(const Student& s) {
    std::cout << s.id << " " << s.name << " " << s.score << "\\n";
}`
      },
      {
        title: '第 3 步：入口文件 main.cpp',
        desc: '只需要 #include "student.h"，千万不要 #include "student.cpp"！',
        code: `#include "student.h"

int main() {
    Student s{101, "LiHua", 95.5};
    printStudent(s);
    return 0;
}`
      }
    ]
  },
  {
    id: 'cs_stl',
    tag: 'stl',
    title: 'C++ 常用 STL 刷题速查（复制即用）',
    badge: '寒假通关',
    items: [
      {
        title: 'vector 动态数组',
        desc: '替代绝大多数原生数组和 new[]，自带长度、自动释放内存。',
        code: `vector<int> v(n, 0);        // n 个 0（圆括号！）
v.push_back(42);            // 尾插
v.pop_back();               // 尾删
for (auto &x : v) x += 1;   // 引用原地修改
for (const auto &x : v) ... // 只读遍历`
      },
      {
        title: 'sort 自定义排序（必须严格 < 或 >）',
        desc: '支持普通数组 sort(a, a+n) 和 vector sort(v.begin(), v.end())。',
        code: `sort(v.begin(), v.end());                      // 升序
sort(v.begin(), v.end(), greater<int>());      // 降序
sort(stus.begin(), stus.end(), [](const Stu& a, const Stu& b) {
    if (a.score != b.score) return a.score > b.score; // 分高在前
    return a.id < b.id;                               // 同分学号小在前
});`
      },
      {
        title: 'string 字符串高频操作',
        desc: '记住 substr 第二个参数是长度！cin 后接 getline 先用 cin >> ws 清换行。',
        code: `string s = "hello_cpp";
string sub = s.substr(6, 3);        // "cpp"（从6取长3）
if (s.find("cpp") != string::npos)  // 判断包含
string line;
getline(cin >> ws, line);           // 安全读一整行（含空格）`
      },
      {
        title: 'map / unordered_map / set / priority_queue',
        desc: '只查键是否存在用 count()，不要用 mp[key]（会悄悄插 0）。',
        code: `map<string, int> mp;
mp["apple"]++;                        // 计数神器
if (mp.count("banana")) { ... }       // 只读判存在

set<int> st;                          // 自动去重 + 升序
priority_queue<int> maxHeap;          // 大根堆
priority_queue<int, vector<int>, greater<int>> minHeap; // 小根堆`
      }
    ]
  },
  {
    id: 'cs_traps',
    tag: 'trap',
    title: 'C/C++ 高频语法坑与格式化对照',
    badge: '避坑清单',
    items: [
      {
        title: 'printf / scanf 常用格式符',
        desc: 'double 输入用 %lf，long long 用 %lld，size_t 用 %zu。',
        code: `int x;        scanf("%d", &x);     printf("%d", x);
long long y;  scanf("%lld", &y);   printf("%lld", y);
double d;     scanf("%lf", &d);    printf("%.2f", d);
size_t n;                          printf("%zu", n);
void *p;                           printf("%p", p);`
      },
      {
        title: '易错优先级提醒（拿不准就加括号）',
        desc: '位运算 & | ^ 的优先级竟然比 == 和 != 还低！',
        code: `if ((x & 1) == 1)  // 正确！别写成 x & 1 == 1
int mid = l + (r - l) / 2; // 防溢出二分中点
long long ans = 1LL * a * b; // 防 int 相乘先溢出`
      }
    ]
  },
  {
    id: 'cs_vs_debug',
    tag: 'trap',
    title: 'Visual Studio 调试排错 5 步法与快捷键',
    badge: 'VS 必备',
    items: [
      {
        title: '最常用的 5 个调试快捷键',
        desc: '不要靠满屏 printf 猜 Bug，学会单步调试效率翻十倍。',
        code: `F9       : 在当前行打/取消红点断点
F5       : 开始调试（一路跑到断点停下）
F10      : 逐过程（单步走，不钻进子函数内部）
F11      : 逐语句（钻进子函数内部一行行看）
Shift+F5 : 停止调试`
      },
      {
        title: '监视窗口 (Watch) 查看指针指向的整个数组！',
        desc: '在 VS 调试时，普通指针 p 默认只能看到第 0 个元素。在监视窗口里输入 “指针名, 长度” 就能展开全部！',
        code: `p, 10      // 在 VS 监视窗口直接展开查看 p[0] ~ p[9]
arr, n     // 动态按变量 n 的长度查看数组内容`
      }
    ]
  },
  {
    id: 'cs_c_file_mem',
    tag: 'c_lang',
    title: 'C 语言文件读写与动态内存标准模板',
    badge: 'C 专区',
    items: [
      {
        title: '安全逐行读文本文件（杜绝 feof 多读一行）',
        desc: '先判空 !fp，用 fgets 返回值作循环条件，顺手去掉行尾 \\r\\n。',
        code: `FILE *fp = fopen("data.txt", "r");
if (!fp) { perror("open"); return 1; }
char line[256];
while (fgets(line, sizeof(line), fp) != NULL) {
    line[strcspn(line, "\\r\\n")] = '\\0';
    printf("%s\\n", line);
}
fclose(fp);`
      },
      {
        title: 'malloc / realloc / free 规范防漏写法',
        desc: '记住乘 sizeof(T)，realloc 先给 tmp 判空，释放完置 NULL。',
        code: `int *p = (int *)malloc(n * sizeof(int));
if (!p) return 1;
int *tmp = (int *)realloc(p, 2 * n * sizeof(int));
if (tmp) p = tmp;
free(p);
p = NULL;`
      }
    ]
  },
  {
    id: 'cs_cpp_poly_tpl',
    tag: 'cpp_lang',
    title: 'C++ 继承多态与模板速查模板',
    badge: 'C++ 专区',
    items: [
      {
        title: '规范多态基类 + 子类 override 模板',
        desc: '基类必写 virtual 析构，子类重写必加 override 防漏 const/参数错。',
        code: `class Shape {
public:
    virtual double area() const = 0;
    virtual ~Shape() = default;
};
class Circle final : public Shape {
    double r;
public:
    explicit Circle(double radius) : r(radius) {}
    double area() const override { return 3.14159 * r * r; }
};`
      },
      {
        title: '函数模板 & 类模板放头文件规范',
        desc: '模板声明和实现一起放 .h / .hpp，混合类型显式指定 <double>。',
        code: `template <typename T>
T clampVal(T x, T lo, T hi) {
    return x < lo ? lo : (x > hi ? hi : x);
}
// 混合类型调用：clampVal<double>(3, 0.5, 2.5);`
      }
    ]
  },
  {
    id: 'cs_cpp_io_exc',
    tag: 'cpp_lang',
    title: 'C++ 文件流、stringstream 与异常捕获模板',
    badge: 'C++ 专区',
    items: [
      {
        title: 'fstream 读写文件 + istringstream 拆行',
        desc: '自动 RAII 关闭文件，切分不定长一行数据超方便。',
        code: `#include <fstream>
#include <sstream>
ifstream in("input.txt");
string line;
while (getline(in, line)) {
    istringstream iss(line);
    int x;
    while (iss >> x) { /* 处理每个数 */ }
}`
      },
      {
        title: 'try-catch 捕获顺序：先子类、后基类、最后兜底',
        desc: '永远按 const 引用捕获异常；析构函数绝不抛异常。',
        code: `try {
    int x = v.at(idx);
} catch (const out_of_range& e) {
    cerr << "越界: " << e.what() << "\\n";
} catch (const exception& e) {
    cerr << "异常: " << e.what() << "\\n";
}`
      }
    ]
  }
];
