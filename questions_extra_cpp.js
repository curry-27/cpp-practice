// C++ 进阶与 Visual Studio 找 Bug 扩容题库（60 道：C++基础 15 + 类与对象 15 + STL 15 + VS 找 Bug 15）
window.CPP_QUESTIONS_EXTRA_CPP = [
  // ==================== C++ 引用与现代基础扩容 (15 题) ====================
  {
    id: 'ref_11', cat: 'cpp_ref', type: 'output', diff: '基础',
    sub: '默认参数必须从右往左连续给出', filename: 'def_arg_rule.cpp',
    prompt: '关于下面两个函数声明，VS 编译结果是？',
    code: `int f1(int a, int b = 2, int c = 3); // 声明 1
int f2(int a = 1, int b, int c = 3); // 声明 2`,
    options: ['声明 1 合法，声明 2 编译报错（默认参数右边不能有非默认参数）', '两句都合法', '两句都报错', '声明 2 合法，声明 1 报错'],
    answer: 0, answerText: '声明 1 合法，声明 2 报错',
    hint: '调用时实参是从左往右依次填进去的，所以默认参数只能靠右放！',
    steps: [
      '若允许 <code>f2</code>，调用 <code>f2(5)</code> 时编译器不知道 5 给 <code>a</code> 还是给 <code>b</code>，因此规定默认参数必须从右向左连续设置。'
    ],
    pitfall: '多文件编写时，默认参数只写在 .h 声明里，不要在 .cpp 定义里重复再写一遍（否则 VS 报 C2572 重定义默认参数）！'
  },
  {
    id: 'ref_12', cat: 'cpp_ref', type: 'output', diff: '基础',
    sub: 'const 引用传参避免拷贝且接收字面量', filename: 'const_ref_str.cpp',
    prompt: '下面函数接收 const string&，传入 "Hello" 字面量后输出什么？',
    code: `#include <iostream>
#include <string>
using namespace std;
size_t lenOf(const string& s) {
    return s.size();
}
int main() {
    cout << lenOf("Hello") << " " << lenOf(string(3, 'A'));
    return 0;
}`,
    options: ['5 3', '6 3', '编译报错：不能传字符串字面量给 string&', '5 1'],
    answer: 0, answerText: '5 3',
    hint: 'const string& 可以绑定隐式构造出来的临时 string 对象；string(3, \'A\') 是 "AAA"。',
    steps: [
      '<code>"Hello"</code> 隐式构造成临时 <code>string</code>，被 <code>const string&</code> 绑定，<code>size() == 5</code>。',
      '<code>string(3, \'A\')</code> 是 <code>"AAA"</code>，长度为 <code>3</code>。'
    ],
    pitfall: '如果去掉 const 写成 string& s，这两次调用都会直接编译报错！'
  },
  {
    id: 'ref_13', cat: 'cpp_ref', type: 'output', diff: '基础',
    sub: 'C++17 结构化绑定遍历 map', filename: 'struct_bind.cpp',
    prompt: '使用 C++17 结构化绑定 auto& [k, v] 遍历 map，输出什么？',
    code: `#include <iostream>
#include <map>
using namespace std;
int main() {
    map<int, int> mp = { {1, 10}, {2, 20} };
    for (auto& [k, v] : mp) v += k;
    cout << mp[1] << " " << mp[2];
    return 0;
}`,
    options: ['11 22', '10 20', '2 4', '11 20'],
    answer: 0, answerText: '11 22',
    hint: 'k 是键（const），v 是值的引用，v += k 直接改掉了 map 里的值。',
    steps: [
      '键 1 对应的值 <code>10 + 1 = 11</code>，键 2 对应的值 <code>20 + 2 = 22</code>。'
    ],
    pitfall: '在 VS 项目属性里把 C++ 语言标准切到 C++17 或 C++20 就能畅享结构化绑定，写 map 遍历特别清爽！'
  },
  {
    id: 'ref_14', cat: 'cpp_ref', type: 'output', diff: '提高',
    sub: 'Lambda 表达式值捕获 [=] 与引用捕获 [&]', filename: 'lambda_cap.cpp',
    prompt: '仔细看 f1 用值捕获、f2 用引用捕获，在 x 改动后分别调用它们，输出什么？',
    code: `#include <iostream>
using namespace std;
int main() {
    int x = 10;
    auto f1 = [x]() { return x; };
    auto f2 = [&x]() { return x; };
    x = 50;
    cout << f1() << " " << f2();
    return 0;
}`,
    options: ['10 50', '50 50', '10 10', '50 10'],
    answer: 0, answerText: '10 50',
    hint: '值捕获在创建 lambda 的那一刻就已经拍了快照存起来；引用捕获实时跟着外部 x 变。',
    steps: [
      '<code>f1</code> 创建时拷贝了 <code>x = 10</code>，后面改 <code>x = 50</code> 不影响 <code>f1()</code>。',
      '<code>f2</code> 捕获了 <code>x</code> 的引用，调用时读到最新值 <code>50</code>。'
    ],
    pitfall: '写 sort 自定义比较器或回调时，需要读取外部局部变量就直接写 [&] 捕获，非常方便。'
  },
  {
    id: 'ref_15', cat: 'cpp_ref', type: 'output', diff: '基础',
    sub: 'std::swap 交换任意类型对象', filename: 'std_swap.cpp',
    prompt: '用标准库 std::swap 交换两个 string，输出什么？',
    code: `#include <iostream>
#include <string>
#include <utility>
using namespace std;
int main() {
    string a = "C++", b = "AI";
    swap(a, b);
    cout << a << "-" << b;
    return 0;
}`,
    options: ['AI-C++', 'C++-AI', 'AI-AI', '编译报错'],
    answer: 0, answerText: 'AI-C++',
    hint: 'std::swap 交换两个 string 只需要交换内部指针和长度，是 O(1) 极速操作。',
    steps: [
      '交换后 <code>a = "AI"</code>，<code>b = "C++"</code>，输出 <code>AI-C++</code>。'
    ],
    pitfall: '写 C++ 代码不要每次手搓三行 int t = a; a = b; b = t;，直接 swap(a, b) 又快又不易错。'
  },
  {
    id: 'ref_16', cat: 'cpp_ref', type: 'output', diff: '提高',
    sub: 'constexpr 编译期常量表达式', filename: 'constexpr_demo.cpp',
    prompt: '在 C++ 中，为什么下面用 constexpr 定义数组长度能通过 VS 编译，而普通变量 n 不行？',
    code: `constexpr int N = 5 * 2;
int a[N]; // 合法！
int m = 10;
// int b[m]; // VS 中报错！`,
    options: ['constexpr 保证 N 在编译期就确定为常量 10；VS 不支持标准 C++ 以外的变长数组 (VLA)', 'constexpr 会把数组放到堆上', '普通变量 m 不能等于 10', 'int a[N] 在 C++ 中也不合法'],
    answer: 0, answerText: 'constexpr 是编译期常量；VS 严格禁止变长数组 int b[m]',
    hint: '很多同学在 Dev-C++(GCC) 写 int a[n] 能跑，换到 Visual Studio 立刻报 C2131，原因就是 VLA 不是标准 C++！',
    steps: [
      '标准 C++ 要求原生栈数组大小必须是编译期常量（如 <code>constexpr</code>）。',
      '运行时才确定长度的数组，在 VS 中请老老实实用 <code>std::vector&lt;int&gt; b(m);</code>。'
    ],
    pitfall: '这是从 Dev-C++ 转到 Visual Studio 最常碰到的差异：动态长度一律用 std::vector，别写 int a[n]！'
  },
  {
    id: 'ref_17', cat: 'cpp_ref', type: 'output', diff: '基础',
    sub: 'C++ 类型转换 static_cast', filename: 'static_cast.cpp',
    prompt: '用 static_cast 做浮点除法，下面输出什么？',
    code: `#include <iostream>
#include <iomanip>
using namespace std;
int main() {
    int a = 7, b = 2;
    double r = static_cast<double>(a) / b;
    cout << fixed << setprecision(1) << r;
    return 0;
}`,
    options: ['3.5', '3.0', '3', '4.0'],
    answer: 0, answerText: '3.5',
    hint: '把 a 转成 double 后，7.0 / 2 自动提升为浮点除法 3.5，保留 1 位小数。',
    steps: [
      '<code>static_cast&lt;double&gt;(7) / 2 = 3.5</code>，<code>fixed << setprecision(1)</code> 输出 <code>3.5</code>。'
    ],
    pitfall: 'C++ 里用 cout 保留小数位数：#include <iomanip>，写 cout << fixed << setprecision(2) << x;。'
  },
  {
    id: 'ref_18', cat: 'cpp_ref', type: 'output', diff: '基础',
    sub: '函数重载不能仅靠返回值类型区分', filename: 'overload_ret.cpp',
    prompt: '下面两个函数参数列表完全一样，只有返回值不同，VS 编译时会怎样？',
    code: `int getVal()    { return 1; }
double getVal() { return 1.5; }`,
    options: ['编译报错 C2556：无法重载仅按返回类型区分的函数', '正常编译，根据接收变量类型自动选', '只产生警告', '总是调用 int 版本'],
    answer: 0, answerText: '编译报错：函数重载不能仅依靠返回值类型区分',
    hint: '如果写一句单独的 getVal(); 不接返回值，编译器根本没法判断该调哪一个！',
    steps: [
      '构成函数重载的条件必须是：<strong>形参个数、形参类型或形参顺序</strong>至少有一项不同，返回值不算签名。'
    ],
    pitfall: '同样，顶层 const（如 void f(int) 和 void f(const int)）也不构成重载！'
  },
  {
    id: 'ref_19', cat: 'cpp_ref', type: 'output', diff: '提高',
    sub: '引用占内存吗？sizeof(引用) 算的是谁？', filename: 'sizeof_ref.cpp',
    prompt: '在 64 位 VS 环境下（指针占 8 字节，char 占 1 字节），sizeof(r) 输出多少？',
    code: `#include <iostream>
using namespace std;
int main() {
    char c = 'A';
    char &r = c;
    cout << sizeof(r) << " " << (&r == &c);
    return 0;
}`,
    options: ['1 1', '8 1', '1 0', '8 0'],
    answer: 0, answerText: '1 1',
    hint: '语法层面上引用完全等同于原变量 c 本身：sizeof(r) 就是 sizeof(c)，&r 就是 &c！',
    steps: [
      '尽管编译器底层通常用指针实现引用，但语法规定 <code>sizeof(r) == sizeof(c) == 1</code>，且 <code>&r == &c</code> 为真（输出 <code>1</code>）。'
    ],
    pitfall: '引用没有独立的“引用自己的地址”，对引用取地址拿到的永远是被绑定对象的地址。'
  },
  {
    id: 'ref_20', cat: 'cpp_ref', type: 'output', diff: '基础',
    sub: '指针引用 int*& 在函数内修改外部指针', filename: 'ptr_ref.cpp',
    prompt: '在 C++ 里可以用“指针的引用”替代二级指针！下面输出什么？',
    code: `#include <iostream>
using namespace std;
void pointTo(int* &p, int &target) {
    p = &target;
}
int main() {
    int a = 1, b = 9;
    int *p = &a;
    pointTo(p, b);
    cout << *p;
    return 0;
}`,
    options: ['9', '1', '编译报错', '0'],
    answer: 0, answerText: '9',
    hint: 'int* &p 是指针 p 本身的引用，函数里改 p 就会直接改 main 里的 p！',
    steps: [
      '<code>pointTo(p, b)</code> 把外部 <code>p</code> 直接改指向 <code>b</code>，解引用 <code>*p</code> 得 <code>9</code>。'
    ],
    pitfall: '以后写链表插入删除（比如改头节点 head），在 C++ 里直接写 Node* &head 比 C 的 Node** 清爽一百倍！'
  },
  {
    id: 'ref_21', cat: 'cpp_ref', type: 'output', diff: '基础',
    sub: 'std::min / std::max 传列表求多值最值', filename: 'minmax_list.cpp',
    prompt: '用花括号给 std::max 传多个数字，输出什么？',
    code: `#include <iostream>
#include <algorithm>
using namespace std;
int main() {
    cout << max({3, 9, 2, 7}) << " " << min({3, 9, 2, 7});
    return 0;
}`,
    options: ['9 2', '3 7', '编译报错：max 只能比两个数', '9 3'],
    answer: 0, answerText: '9 2',
    hint: 'C++11 起 <algorithm> 的 max/min 支持传入初始化列表 {a, b, c, d}。',
    steps: [
      '最大值 <code>9</code>，最小值 <code>2</code>，输出 <code>9 2</code>。'
    ],
    pitfall: '注意 max(a, b) 要求两个实参类型严格一致！如果一个是 int 一个是 size_t，会编译报错，要强转一下。'
  },
  {
    id: 'ref_22', cat: 'cpp_ref', type: 'output', diff: '基础',
    sub: 'string 与数值互转 stoi / to_string', filename: 'stoi_demo.cpp',
    prompt: '下面数字和字符串互相转换的代码输出什么？',
    code: `#include <iostream>
#include <string>
using namespace std;
int main() {
    int n = stoi("123") + 7;
    string s = to_string(n) + "0";
    cout << s;
    return 0;
}`,
    options: ['1300', '12370', '130', '编译报错'],
    answer: 0, answerText: '1300',
    hint: 'stoi("123") 得 123，加 7 得 130，转回字符串再拼一个字符 "0"。',
    steps: [
      '<code>n = 130</code>，<code>to_string(130) + "0"</code> 是字符串拼接，结果为 <code>"1300"</code>。'
    ],
    pitfall: '数字超 int 范围请用 stoll 转 long long，浮点用 stod 转 double。'
  },
  {
    id: 'ref_23', cat: 'cpp_ref', type: 'output', diff: '提高',
    sub: 'boolalpha 与布尔值默认输出', filename: 'bool_out.cpp',
    prompt: 'C++ 默认把 bool 打成 1/0，加上 boolalpha 后输出什么？',
    code: `#include <iostream>
using namespace std;
int main() {
    bool ok = (3 < 5);
    cout << ok << " " << boolalpha << ok;
    return 0;
}`,
    options: ['1 true', 'true true', '1 1', 'true 1'],
    answer: 0, answerText: '1 true',
    hint: '先按默认格式打 1，再开启 boolalpha 标志打 true。',
    steps: [
      '第一个 <code>ok</code> 输出 <code>1</code>，遇到 <code>boolalpha</code> 操纵符后第二个 <code>ok</code> 输出 <code>true</code>。'
    ],
    pitfall: 'boolalpha 会一直保持生效直到输出 noboolalpha，刷题时按题目要求决定打印 1/0 还是 true/false。'
  },
  {
    id: 'ref_24', cat: 'cpp_ref', type: 'output', diff: '基础',
    sub: 'cin 读字符串遇到空格自动停止', filename: 'cin_space.cpp',
    prompt: '如果用户在控制台输入 "Hello World" 并按回车，下面代码输出什么？',
    code: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string s;
    cin >> s;
    cout << s;
    return 0;
}`,
    options: ['Hello', 'Hello World', 'World', '空字符串'],
    answer: 0, answerText: 'Hello',
    hint: 'cin >> 遇到空格、制表符或回车就会立刻停下！',
    steps: [
      '<code>cin >> s</code> 只读走空格前的 <code>"Hello"</code>，后面的 <code>" World"</code> 还留在输入缓冲区里。',
      '需要读含空格的整行请用 <code>getline(cin, s)</code>。'
    ],
    pitfall: '审题看到“输入包含空格的一行句子”，立刻切 getline，千万别用 cin >>！'
  },
  {
    id: 'ref_25', cat: 'cpp_ref', type: 'output', diff: '提高',
    sub: '智能指针 unique_ptr 自动释放免漏 delete', filename: 'unique_ptr.cpp',
    prompt: '现代 C++ 用 make_unique 管理堆内存，下面代码输出什么且有无内存泄漏？',
    code: `#include <iostream>
#include <memory>
using namespace std;
int main() {
    auto p = make_unique<int>(42);
    *p += 8;
    cout << *p;
    return 0;
}`,
    options: ['输出 50，离开作用域自动 delete，无内存泄漏', '输出 50，但没写 delete 会内存泄漏', '输出 42', '编译报错'],
    answer: 0, answerText: '输出 50，自动释放无泄漏',
    hint: 'unique_ptr 是独占智能指针，析构时自动帮你调 delete！',
    steps: [
      '<code>*p</code> 从 42 加 8 变成 <code>50</code>；<code>main</code> 返回时 <code>p</code> 的析构函数自动释放堆内存。'
    ],
    pitfall: 'unique_ptr 不能拷贝（防止二次释放），转移所有权用 std::move(p)。'
  },

  // ==================== 类与对象扩容 (15 题) ====================
  {
    id: 'oop_11', cat: 'cpp_oop', type: 'output', diff: '基础',
    sub: '自定义带参构造后编译器不再生成默认无参构造', filename: 'no_def_ctor.cpp',
    prompt: '下面代码中 Student 只写了带参构造函数，main 里 Student s; 会怎样？',
    code: `class Student {
    int id;
public:
    Student(int i) : id(i) {}
};
int main() {
    Student s; // 会发生什么？
}`,
    options: ['编译报错 C2512：没有合适的默认构造函数可用', '正常编译，id 自动初始化为 0', '正常编译，id 为随机值', '运行期崩溃'],
    answer: 0, answerText: '编译报错：写了自定义构造函数后不再自动生成默认无参构造',
    hint: '一旦你自己写了任意构造函数，编译器就不再送你免费的默认无参构造了！',
    steps: [
      '需要无参构造时，显式补一句 <code>Student() = default;</code> 或给参数加默认值 <code>Student(int i = 0)</code>。'
    ],
    pitfall: '用 vector<Student> v(10); 也会调用默认构造函数，所以类常顺手补一句 Student() = default;。'
  },
  {
    id: 'oop_12', cat: 'cpp_oop', type: 'output', diff: '基础',
    sub: '继承中基类与派生类的构造/析构顺序', filename: 'inherit_order.cpp',
    prompt: '创建派生类对象 Dog 时，基类 Animal 与派生类 Dog 的构造和析构顺序是什么？',
    code: `#include <iostream>
using namespace std;
class Animal {
public:
    Animal()  { cout << "A+ "; }
    ~Animal() { cout << "A- "; }
};
class Dog : public Animal {
public:
    Dog()  { cout << "D+ "; }
    ~Dog() { cout << "D- "; }
};
int main() {
    Dog d;
    return 0;
}`,
    options: ['A+ D+ D- A- ', 'D+ A+ D- A- ', 'A+ D+ A- D- ', 'D+ A+ A- D- '],
    answer: 0, answerText: 'A+ D+ D- A- ',
    hint: '盖房子先打地基（基类）再盖二楼（派生类）；拆房子先拆二楼再拆地基！',
    steps: [
      '构造顺序：先基类 <code>A+</code>，再派生类 <code>D+</code>。',
      '析构顺序正好相反：先派生类 <code>D-</code>，再基类 <code>A-</code>。'
    ],
    pitfall: '记住口诀：“先父后子构造，先子后父析构”。'
  },
  {
    id: 'oop_13', cat: 'cpp_oop', type: 'output', diff: '提高',
    sub: '类成员对象与自身构造顺序', filename: 'member_ctor.cpp',
    prompt: '类 Outer 里有一个成员变量 m（类型是 Inner），构造 Outer 时谁先构造？',
    code: `#include <iostream>
using namespace std;
class Inner {
public:
    Inner() { cout << "In "; }
};
class Outer {
    Inner m;
public:
    Outer() { cout << "Out "; }
};
int main() {
    Outer o;
    return 0;
}`,
    options: ['In Out ', 'Out In ', '只输出 Out ', '只输出 In '],
    answer: 0, answerText: 'In Out ',
    hint: '必须先把所有零件（成员对象）造好，才能执行宿主类自己的构造函数体！',
    steps: [
      '完整顺序：基类构造 → 成员对象按声明顺序构造（<code>In</code>）→ 自身构造函数体（<code>Out</code>）。'
    ],
    pitfall: '如果成员对象没有默认构造，必须在宿主类的初始化列表里显式构造它。'
  },
  {
    id: 'oop_14', cat: 'cpp_oop', type: 'output', diff: '提高',
    sub: 'const 成员和引用成员必须在初始化列表初始化', filename: 'const_mem_init.cpp',
    prompt: '下面类里有 const int id 成员，为什么在构造函数体内写 id = x; 会编译报错？',
    code: `class User {
    const int id;
public:
    User(int x) { id = x; } // 编译报错！
};`,
    options: ['进入构造函数体时成员已创建完毕，const 成员只能初始化不能再赋值，必须写 : id(x) {}', '类里不能定义 const 成员', 'x 也必须是 const int', 'id 必须写成 static'],
    answer: 0, answerText: 'const 成员和引用成员必须放在初始化列表 : id(x) 中初始化',
    hint: '初始化列表是“出生时赋初值”，函数体大括号里已经是“出生后再赋值”了！',
    steps: [
      '必须用初始化列表初始化的三类成员：① <code>const</code> 成员；② 引用成员；③ 没有默认构造函数的类类型成员。'
    ],
    pitfall: '不管是不是 const 成员，平时写构造函数都尽量优先用初始化列表，效率更高！'
  },
  {
    id: 'oop_15', cat: 'cpp_oop', type: 'output', diff: '基础',
    sub: 'static 静态成员函数没有 this 指针', filename: 'static_fn.cpp',
    prompt: '下面代码中 static 成员函数试图访问普通成员变量 x，会发生什么？',
    code: `class Demo {
    int x = 1;
    static int y;
public:
    static int f() {
        return x + y; // 报错！
    }
};`,
    options: ['编译报错：静态成员函数没有 this 指针，不能访问非静态成员 x（只能访问静态成员 y）', '正常编译运行', '静态成员函数不能访问 y', '只有构造函数里能访问 x'],
    answer: 0, answerText: '编译报错：静态成员函数没有 this，不能访问非静态成员 x',
    hint: '调用 Demo::f() 时根本不需要创建对象，所以不存在 this 指针，也不知道要读哪个对象的 x！',
    steps: [
      '静态成员函数属于整个类而不是某个对象，没有隐藏参数 <code>this</code>，因此只能直接访问其他 <code>static</code> 成员。'
    ],
    pitfall: '反过来，普通成员函数既可以访问普通成员，也可以自由访问 static 成员。'
  },
  {
    id: 'oop_16', cat: 'cpp_oop', type: 'output', diff: '提高',
    sub: 'explicit 阻止意外隐式类型转换', filename: 'explicit_ctor.cpp',
    prompt: '给单参构造函数加上 explicit 后，下面哪一行会编译报错？',
    code: `class Meter {
    int m;
public:
    explicit Meter(int v) : m(v) {}
};
int main() {
    Meter a(10);   // 行 1
    Meter b = 10;  // 行 2
}`,
    options: ['行 2 编译报错：explicit 禁止了 int 到 Meter 的隐式拷贝初始化', '行 1 编译报错', '两行都报错', '两行都合法'],
    answer: 0, answerText: '行 2 报错，行 1 显式直接初始化合法',
    hint: 'Meter b = 10 试图隐式把 10 转成 Meter，加了 explicit 后必须显式写 Meter(10)。',
    steps: [
      '单参构造函数默认允许隐式转换（比如给函数传 int 悄悄转成 Meter），加上 <code>explicit</code> 可防止难以察觉的误传参。'
    ],
    pitfall: 'C++ 工程规范建议：凡是单参数构造函数，除非明确需要隐式转换，否则一律加上 explicit！'
  },
  {
    id: 'oop_17', cat: 'cpp_oop', type: 'output', diff: '提高',
    sub: '纯虚函数与抽象类不能直接实例化', filename: 'abstract_cls.cpp',
    prompt: '基类 Shape 有纯虚函数 virtual double area() const = 0;，下面哪句合法？',
    code: `class Shape {
public:
    virtual double area() const = 0;
};
class Square : public Shape {
    double a;
public:
    Square(double x) : a(x) {}
    double area() const override { return a * a; }
};`,
    options: ['不能定义 Shape s;，但可以定义 Shape* p = new Square(3); 并调用 p->area() 得 9', '可以直接定义 Shape s; 并调 area() 返回 0', 'Square 也不能实例化', '纯虚函数不能被 override'],
    answer: 0, answerText: '抽象类不能直接实例化，但可以用其指针/引用指向具体子类实现多态',
    hint: '含纯虚函数的类叫抽象类（接口），只能由实现了全部纯虚函数的子类去实例化。',
    steps: [
      '<code>Shape</code> 是抽象类，禁止直接创建对象；<code>Square</code> 重写了 <code>area()</code>，因此可以创建并通过基类指针多态调用。'
    ],
    pitfall: '派生类重写虚函数时，随手在后面加上 override 关键字，参数不小心写错时 VS 会立刻帮你抓出来！'
  },
  {
    id: 'oop_18', cat: 'cpp_oop', type: 'output', diff: '基础',
    sub: '友元函数 friend 访问类私有成员', filename: 'friend_fn.cpp',
    prompt: '通过 friend 声明重载 << 打印私有成员，下面输出什么？',
    code: `#include <iostream>
using namespace std;
class Pt {
    int x, y;
public:
    Pt(int a, int b) : x(a), y(b) {}
    friend ostream& operator<<(ostream& os, const Pt& p) {
        return os << "(" << p.x << "," << p.y << ")";
    }
};
int main() {
    Pt p(3, 4);
    cout << p;
    return 0;
}`,
    options: ['(3,4)', '编译报错：x 和 y 是 private', '3 4', '4,3'],
    answer: 0, answerText: '(3,4)',
    hint: '友元函数虽然不是成员函数，但被类授予了访问 private 成员的特权。',
    steps: [
      '重载 <code>&lt;&lt;</code> 左边是 <code>ostream</code>（不是 <code>Pt</code>），因此必须写成非成员函数，加上 <code>friend</code> 即可优雅读取 <code>p.x, p.y</code>。'
    ],
    pitfall: '重载 << 记得返回 ostream&，才能支持 cout << p1 << " " << p2 连续输出！'
  },
  {
    id: 'oop_19', cat: 'cpp_oop', type: 'output', diff: '提高',
    sub: '前置 ++ 与后置 ++ 运算符重载区分', filename: 'op_inc.cpp',
    prompt: 'C++ 里区分前置 ++c 和后置 c++ 重载的语法标志是什么？下面输出什么？',
    code: `#include <iostream>
using namespace std;
class Num {
public:
    int v;
    Num(int x) : v(x) {}
    Num& operator++()    { v += 10; return *this; }
    Num  operator++(int) { Num old = *this; v += 1; return old; }
};
int main() {
    Num n(5);
    Num a = n++;
    Num b = ++n;
    cout << a.v << " " << b.v << " " << n.v;
    return 0;
}`,
    options: ['5 16 16', '6 16 16', '15 16 16', '5 15 16'],
    answer: 0, answerText: '5 16 16',
    hint: '带哑元参数 (int) 的是后置 ++（加 1 返回旧值）；无参数的是前置 ++（加 10 返回新值引用）。',
    steps: [
      '<code>a = n++</code> 调用后置版本：<code>a.v = 5</code>，<code>n.v</code> 变为 <code>6</code>。',
      '<code>b = ++n</code> 调用前置版本：<code>n.v</code> 加 10 变 <code>16</code>，<code>b.v = 16</code>。'
    ],
    pitfall: '写迭代器循环推荐写 ++it 而不是 it++，因为前置 ++ 不用拷贝构造一份临时旧对象！'
  },
  {
    id: 'oop_20', cat: 'cpp_oop', type: 'output', diff: '提高',
    sub: '对象切片（Object Slicing）现象', filename: 'obj_slice.cpp',
    prompt: '注意这次是把 Derived 按【值】赋给 Base（不是指针也不是引用）！输出什么？',
    code: `#include <iostream>
using namespace std;
class Base {
public:
    virtual void say() { cout << "Base"; }
};
class Sub : public Base {
public:
    void say() override { cout << "Sub"; }
};
int main() {
    Sub s;
    Base b = s;
    b.say();
    return 0;
}`,
    options: ['Base', 'Sub', '编译报错', 'BaseSub'],
    answer: 0, answerText: 'Base',
    hint: '按值拷贝给 Base b 时，派生类特有部分被“切掉”，b 本身就是一个货真价实的 Base 对象！',
    steps: [
      '多态只通过<strong>基类指针（Base*）或基类引用（Base&）</strong>触发。',
      '<code>Base b = s;</code> 发生了对象切片，<code>b</code> 的动态类型就是 <code>Base</code>，输出 <code>Base</code>。'
    ],
    pitfall: '想用容器存多种派生类对象实现多态，必须存 vector<unique_ptr<Base>> 或 Base*，不能直接存 vector<Base>！'
  },
  {
    id: 'oop_21', cat: 'cpp_oop', type: 'output', diff: '基础',
    sub: '类内成员默认初始值与构造函数初始化列表优先级', filename: 'inclass_init.cpp',
    prompt: '类里写了 int x = 10;，构造函数初始化列表又写了 x(20)，最终 x 是多少？',
    code: `#include <iostream>
using namespace std;
class Foo {
public:
    int x = 10;
    int y = 5;
    Foo() : x(20) {}
};
int main() {
    Foo f;
    cout << f.x << " " << f.y;
    return 0;
}`,
    options: ['20 5', '10 5', '20 0', '编译报错：重复初始化'],
    answer: 0, answerText: '20 5',
    hint: '初始化列表优先级高于类内默认初始值；列表里没写的 y 则自动采用类内默认值 5。',
    steps: [
      '<code>x</code> 被初始化列表覆盖为 <code>20</code>，<code>y</code> 使用类内默认值 <code>5</code>，输出 <code>20 5</code>。'
    ],
    pitfall: '给成员变量写类内默认值（如 int x = 0;）能彻底杜绝漏初始化导致的随机垃圾值！'
  },
  {
    id: 'oop_22', cat: 'cpp_oop', type: 'output', diff: '提高',
    sub: '委托构造函数（C++11）', filename: 'delegate_ctor.cpp',
    prompt: '无参构造把工作委托给带参构造，下面输出什么？',
    code: `#include <iostream>
using namespace std;
class Rect {
public:
    int w, h;
    Rect(int a, int b) : w(a), h(b) { cout << "2 "; }
    Rect() : Rect(3, 4) { cout << "0 "; }
};
int main() {
    Rect r;
    cout << r.w * r.h;
    return 0;
}`,
    options: ['2 0 12', '0 2 12', '2 12', '编译报错'],
    answer: 0, answerText: '2 0 12',
    hint: '先跑完被委托的 Rect(3, 4)（打 2），再跑回无参构造的函数体（打 0）。',
    steps: [
      '委托构造先执行 <code>Rect(3, 4)</code> 设置 <code>w=3, h=4</code> 并打印 <code>2 </code>，随后回到 <code>Rect()</code> 体打印 <code>0 </code>，最后打印面积 <code>12</code>。'
    ],
    pitfall: '委托构造能避免多个构造函数里把相同的初始化代码复制粘贴好几遍。'
  },
  {
    id: 'oop_23', cat: 'cpp_oop', type: 'output', diff: '提高',
    sub: '禁止拷贝 = delete 防止误复制', filename: 'delete_copy.cpp',
    prompt: '给类写上 NoCopy(const NoCopy&) = delete; 后，下面哪句合法？',
    code: `class NoCopy {
public:
    NoCopy() = default;
    NoCopy(const NoCopy&) = delete;
};
int main() {
    NoCopy a;
    // ① NoCopy b = a;
    // ② NoCopy &r = a;
}`,
    options: ['② 合法（引用不触发拷贝），① 编译报错', '①② 都报错', '① 合法，② 报错', '①② 都合法'],
    answer: 0, answerText: '② 合法，① 编译报错',
    hint: '绑定引用只是起别名，不会调用拷贝构造函数！',
    steps: [
      '① 需要调用拷贝构造函数（已被 <code>= delete</code> 禁用），直接编译报错；② 只是引用绑定，完全合法。'
    ],
    pitfall: '写管理文件句柄或裸指针的类如果不打算支持拷贝，顺手把拷贝构造和赋值 = delete，比放任浅拷贝崩溃安全得多！'
  },
  {
    id: 'oop_24', cat: 'cpp_oop', type: 'output', diff: '提高',
    sub: 'mutable 允许在 const 成员函数中修改缓存字段', filename: 'mutable_demo.cpp',
    prompt: '下面 read() 是 const 成员函数，却修改了 mutable int reads，结果如何？',
    code: `#include <iostream>
using namespace std;
class Cache {
    int val = 42;
    mutable int reads = 0;
public:
    int get() const { reads++; return val; }
    int count() const { return reads; }
};
int main() {
    const Cache c;
    c.get(); c.get();
    cout << c.count();
    return 0;
}`,
    options: ['2', '编译报错：const 函数不能修改成员', '0', '42'],
    answer: 0, answerText: '2',
    hint: 'mutable 专门用来标记“即使在 const 对象/const 成员函数里也允许被修改”的辅助统计/缓存变量。',
    steps: [
      '调用两次 <code>c.get()</code> 后，<code>reads</code> 自增两次变成 <code>2</code>。'
    ],
    pitfall: '不要滥用 mutable 绕过 const 设计，仅用于访问计数、懒加载缓存、互斥锁等逻辑只读场景。'
  },
  {
    id: 'oop_25', cat: 'cpp_oop', type: 'output', diff: '基础',
    sub: '类成员函数声明在 .h、实现在 .cpp 的作用域写法', filename: 'cls_scope.cpp',
    prompt: '在 .cpp 文件中实现头文件中声明的成员函数 Dog::bark()，正确写法是？',
    code: `// dog.h
class Dog {
public:
    void bark() const;
};`,
    options: ['void Dog::bark() const { ... }', 'void bark() const { ... }', 'Dog::void bark() const { ... }', 'void Dog::bark() { ... }（const 可省略）'],
    answer: 0, answerText: 'void Dog::bark() const { ... }',
    hint: '返回值在前，类名::函数名在中间，末尾的 const 必须和声明完全一致！',
    steps: [
      '类外定义必须加作用域限定 <code>Dog::</code>，并且末尾 <code>const</code> 也是函数签名的一部分，漏写会报错不匹配。'
    ],
    pitfall: '在 VS 里把光标停在 .h 的函数声明上按 Alt+Enter，可直接一键在 .cpp 里生成完整准确的函数定义骨架！'
  },

  // ==================== 常用 STL 扩容 (15 题) ====================
  {
    id: 'stl_11', cat: 'cpp_stl', type: 'output', diff: '基础',
    sub: 'vector::reserve 与 vector::resize 的本质区别', filename: 'vec_res.cpp',
    prompt: 'reserve 只预留容量不改 size，resize 会真正改变元素个数！输出什么？',
    code: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> v1, v2;
    v1.reserve(5);
    v2.resize(5);
    cout << v1.size() << " " << v2.size();
    return 0;
}`,
    options: ['0 5', '5 5', '5 0', '0 0'],
    answer: 0, answerText: '0 5',
    hint: 'reserve(5) 后 v1 里依然是空的（0 个元素），此时访问 v1[0] 会越界！resize(5) 会真的填进 5 个 0。',
    steps: [
      '<code>v1.reserve(5)</code> 只提前申请了内存（<code>capacity >= 5</code>），<code>size</code> 还是 <code>0</code>。',
      '<code>v2.resize(5)</code> 真正构造了 5 个 <code>0</code>，<code>size</code> 为 <code>5</code>。'
    ],
    pitfall: '想提前开好空间后面用 push_back 提速用 reserve；想直接用 v[i] 下标访问必须用 resize 或构造 vector<int> v(n)！'
  },
  {
    id: 'stl_12', cat: 'cpp_stl', type: 'output', diff: '提高',
    sub: 'sort + unique + erase 经典去重三连', filename: 'vec_unique.cpp',
    prompt: '用 STL 标准套路对 vector 排序并去重，最后输出什么？',
    code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    vector<int> v = {4, 1, 4, 2, 1, 2};
    sort(v.begin(), v.end());
    v.erase(unique(v.begin(), v.end()), v.end());
    cout << v.size() << ":" << v[1];
    return 0;
}`,
    options: ['3:2', '6:1', '3:1', '3:4'],
    answer: 0, answerText: '3:2',
    hint: '先 sort 成 {1,1,2,2,4,4}，unique 把不重复元素挪到前面 {1,2,4,...}，再 erase 裁掉多余尾巴！',
    steps: [
      '排序去重后 <code>v = {1, 2, 4}</code>，长度 <code>3</code>，<code>v[1] = 2</code>。'
    ],
    pitfall: '切记两件事：① unique 只能去“相邻”重复元素，所以前面必须先 sort；② unique 本身不会缩小 size，必须配合 v.erase(...) 裁掉尾巴！'
  },
  {
    id: 'stl_13', cat: 'cpp_stl', type: 'output', diff: '基础',
    sub: 'std::reverse 反转字符串与数组', filename: 'stl_rev.cpp',
    prompt: '使用 reverse 局部反转字符串，输出什么？',
    code: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;
int main() {
    string s = "abcdef";
    reverse(s.begin() + 1, s.begin() + 5);
    cout << s;
    return 0;
}`,
    options: ['aedcbf', 'afedcb', 'adcbef', 'abedcf'],
    answer: 0, answerText: 'aedcbf',
    hint: '区间 [begin+1, begin+5) 包含下标 1,2,3,4 即 "bcde"，反转成 "edcb"，首尾 a 和 f 不动。',
    steps: [
      '<code>"bcde"</code> 反转为 <code>"edcb"</code>，拼回首尾得 <code>"aedcbf"</code>。'
    ],
    pitfall: '判断回文串超简写法：string t = s; reverse(t.begin(), t.end()); return s == t;。'
  },
  {
    id: 'stl_14', cat: 'cpp_stl', type: 'output', diff: '基础',
    sub: 'unordered_map 与 map 的核心区别', filename: 'umap_vs_map.cpp',
    prompt: '刷题做频次统计时，std::map 和 std::unordered_map 最关键的差异是？',
    code: `map<string, int> m1;
unordered_map<string, int> m2;`,
    options: ['map 按键自动有序、查询 O(log n)；unordered_map 无序哈希、平均查询 O(1)', 'unordered_map 自动按键排序，map 不排序', 'map 只能存 int 键', 'unordered_map 允许键重复'],
    answer: 0, answerText: 'map 有序 O(log n)，unordered_map 哈希无序平均 O(1)',
    hint: '不需要按键排序遍历时，unordered_map 通常更快；需要按顺序遍历或二分查找键时用 map。',
    steps: [
      '<code>map</code> 底层红黑树，遍历天然按键升序，稳定 <code>O(log n)</code>。',
      '<code>unordered_map</code> 底层哈希表，不保证遍历顺序，平均 <code>O(1)</code>。'
    ],
    pitfall: '需要“同键存多个值”请用 multimap / multiset，或直接用 map<K, vector<V>>。'
  },
  {
    id: 'stl_15', cat: 'cpp_stl', type: 'output', diff: '基础',
    sub: 'multiset 允许重复元素且 erase(val) 会全删！', filename: 'multiset_erase.cpp',
    prompt: 'multiset 里有两个 5，注意 ms.erase(5) 和 ms.erase(ms.find(5)) 的天壤之别！输出多少？',
    code: `#include <iostream>
#include <set>
using namespace std;
int main() {
    multiset<int> ms = {1, 5, 5, 8};
    ms.erase(5);
    cout << ms.size();
    return 0;
}`,
    options: ['2', '3', '1', '0'],
    answer: 0, answerText: '2',
    hint: '传值 ms.erase(5) 会把【所有】等于 5 的元素全删光！只删一个必须传迭代器 ms.erase(ms.find(5))！',
    steps: [
      '<code>ms.erase(5)</code> 一次性删掉了两个 <code>5</code>，只剩 <code>{1, 8}</code>，<code>size == 2</code>。'
    ],
    pitfall: '这是刷题用 multiset 最经典的翻车点：只想删 1 个 5，必须先 auto it = ms.find(5); if (it != ms.end()) ms.erase(it);！'
  },
  {
    id: 'stl_16', cat: 'cpp_stl', type: 'output', diff: '基础',
    sub: 'deque 双端队列头尾都能 O(1) 插入删除', filename: 'stl_deque.cpp',
    prompt: '下面对 deque 双端队列操作后，输出首尾元素：',
    code: `#include <iostream>
#include <deque>
using namespace std;
int main() {
    deque<int> dq = {2, 3};
    dq.push_front(1);
    dq.push_back(4);
    dq.pop_front();
    cout << dq.front() << " " << dq.back();
    return 0;
}`,
    options: ['2 4', '1 4', '2 3', '3 4'],
    answer: 0, answerText: '2 4',
    hint: '依次变化：{2,3} -> {1,2,3} -> {1,2,3,4} -> {2,3,4}。',
    steps: [
      '头插 1、尾插 4 后为 <code>{1, 2, 3, 4}</code>，头删 1 后首尾分别为 <code>2</code> 和 <code>4</code>。'
    ],
    pitfall: 'vector 头插要挪动全部元素是 O(n)，需要频繁头尾操作（如滑动窗口单调队列）就用 deque！'
  },
  {
    id: 'stl_17', cat: 'cpp_stl', type: 'output', diff: '基础',
    sub: 'std::accumulate 求和初值类型陷阱', filename: 'stl_acc.cpp',
    prompt: '用 accumulate 给 vector 求和，注意第三个参数是初值 10！输出多少？',
    code: `#include <iostream>
#include <vector>
#include <numeric>
using namespace std;
int main() {
    vector<int> v = {1, 2, 3, 4};
    int s = accumulate(v.begin(), v.end(), 10);
    cout << s;
    return 0;
}`,
    options: ['20', '10', '24', '14'],
    answer: 0, answerText: '20',
    hint: '初值 10 + 1 + 2 + 3 + 4 = 20。',
    steps: [
      '<code>accumulate</code> 在头文件 <code>&lt;numeric&gt;</code> 中，从初值 <code>10</code> 开始累加得 <code>20</code>。'
    ],
    pitfall: '如果数组和会超过 int 上限，第三个参数一定要写 0LL（long long 零），写 0 会在累加过程中按 int 溢出！'
  },
  {
    id: 'stl_18', cat: 'cpp_stl', type: 'output', diff: '提高',
    sub: 'string::erase 与 string::replace 局部编辑', filename: 'str_edit.cpp',
    prompt: '对 string 执行 erase(pos, len) 后，输出什么？',
    code: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string s = "ab123cd";
    s.erase(2, 3);
    cout << s;
    return 0;
}`,
    options: ['abcd', 'ab3cd', 'ab1cd', '123cd'],
    answer: 0, answerText: 'abcd',
    hint: '和 substr 一样，s.erase(2, 3) 表示从下标 2 开始删掉长度为 3 的子串 "123"。',
    steps: [
      '删掉下标 2、3、4 处的 <code>"123"</code>，剩下 <code>"abcd"</code>。'
    ],
    pitfall: '注意区分子串版 s.erase(pos, len) 和迭代器版 s.erase(it1, it2) 的参数含义。'
  },
  {
    id: 'stl_19', cat: 'cpp_stl', type: 'output', diff: '基础',
    sub: 'std::count 统计元素出现次数', filename: 'stl_count.cpp',
    prompt: '用 <algorithm> 里的 count 统计数字 3 的个数，输出什么？',
    code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    vector<int> v = {3, 1, 3, 5, 3, 2};
    cout << count(v.begin(), v.end(), 3);
    return 0;
}`,
    options: ['3', '6', '2', '4'],
    answer: 0, answerText: '3',
    hint: '线性扫描区间统计等于 3 的个数。',
    steps: [
      '下标 0、2、4 都是 <code>3</code>，返回 <code>3</code>。'
    ],
    pitfall: 'std::count 对 vector 是 O(n) 扫描，而 set/map 自带的成员函数 s.count(x) 是 O(log n)，优先调容器自带成员函数。'
  },
  {
    id: 'stl_20', cat: 'cpp_stl', type: 'output', diff: '提高',
    sub: 'next_permutation 生成下一个字典序排列', filename: 'next_perm.cpp',
    prompt: '对 {1, 2, 3} 调用一次 next_permutation 后，数组变成什么？',
    code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    vector<int> v = {1, 2, 3};
    next_permutation(v.begin(), v.end());
    cout << v[0] << v[1] << v[2];
    return 0;
}`,
    options: ['132', '213', '321', '123'],
    answer: 0, answerText: '132',
    hint: '按字典序排，123 紧接着的下一个排列是 132，再下一个才是 213。',
    steps: [
      '全排列字典序：<code>123 -> 132 -> 213 -> 231 -> 312 -> 321</code>，调用一次变成 <code>132</code>。'
    ],
    pitfall: '想用 do { ... } while (next_permutation(...)) 枚举全部排列，开始前一定要先 sort 成最小字典序！'
  },
  {
    id: 'stl_21', cat: 'cpp_stl', type: 'output', diff: '基础',
    sub: '二维 vector 创建 n×m 网格', filename: 'vec_2d.cpp',
    prompt: '用二维 vector 创建 3 行 4 列全为 7 的矩阵，输出什么？',
    code: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<vector<int>> g(3, vector<int>(4, 7));
    cout << g.size() << "x" << g[0].size() << "=" << g[2][3];
    return 0;
}`,
    options: ['3x4=7', '4x3=7', '3x4=0', '编译报错'],
    answer: 0, answerText: '3x4=7',
    hint: '外层 3 个元素，每个元素都是长为 4、初值为 7 的 vector<int>。',
    steps: [
      '行数 <code>g.size() = 3</code>，列数 <code>g[0].size() = 4</code>，任意元素都是 <code>7</code>，输出 <code>3x4=7</code>。'
    ],
    pitfall: '这行 vector<vector<int>> g(n, vector<int>(m, 0)); 强烈建议背熟，做动态规划和网格题天天用！'
  },
  {
    id: 'stl_22', cat: 'cpp_stl', type: 'output', diff: '提高',
    sub: '小根堆 priority_queue 的正确声明写法', filename: 'min_heap.cpp',
    prompt: '下面小根堆连续 push 后取 top()，输出什么？',
    code: `#include <iostream>
#include <queue>
#include <vector>
using namespace std;
int main() {
    priority_queue<int, vector<int>, greater<int>> pq;
    pq.push(15); pq.push(4); pq.push(9);
    cout << pq.top();
    return 0;
}`,
    options: ['4', '15', '9', '编译报错'],
    answer: 0, answerText: '4',
    hint: '传了 greater<int> 的 priority_queue 是小根堆，最小元素在堆顶！',
    steps: [
      '小根堆中 4、9、15 的最小者 <code>4</code> 位于堆顶，输出 <code>4</code>。'
    ],
    pitfall: '注意和 sort 反直觉的地方：sort 传 greater 是降序（大的在前），priority_queue 传 greater 是小根堆（小的在顶）！'
  },
  {
    id: 'stl_23', cat: 'cpp_stl', type: 'output', diff: '基础',
    sub: 'vector::at() 越界抛异常 vs [] 不检查', filename: 'vec_at.cpp',
    prompt: '关于 vector 的 v[i] 和 v.at(i)，下面说法正确的是？',
    code: `vector<int> v = {10, 20};
// v[5]   vs   v.at(5)`,
    options: ['v.at(5) 会做边界检查并抛出 std::out_of_range 异常；v[5] Release 下不检查直接越界未定义', 'v[5] 会自动把 vector 扩容到 6 个元素', '两者完全没有区别', 'v.at(5) 越界会返回 0'],
    answer: 0, answerText: 'at() 做越界检查抛异常，[] 不检查追求极致速度',
    hint: 'at() 带安全护栏，[] 更快但要你自己保证下标合法。',
    steps: [
      '在 Visual Studio Debug 模式下，微软给 <code>v[i]</code> 也加了断言保护，但 Release 模式下不会检查；需要绝对安全捕获异常时用 <code>at()</code>。'
    ],
    pitfall: '不要指望 v[5] = 1 会自动扩容——往末尾加元素必须用 v.push_back(1)！'
  },
  {
    id: 'stl_24', cat: 'cpp_stl', type: 'output', diff: '基础',
    sub: 'max_element 返回的是迭代器（不是值！）', filename: 'max_elem.cpp',
    prompt: '用 *max_element 找到数组最大值和它的下标，输出什么？',
    code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    vector<int> v = {4, 9, 2, 7};
    auto it = max_element(v.begin(), v.end());
    cout << *it << " " << (it - v.begin());
    return 0;
}`,
    options: ['9 1', '9 0', '7 3', '编译报错'],
    answer: 0, answerText: '9 1',
    hint: 'max_element 返回指向最大值的迭代器，解引用 *it 拿值，减 v.begin() 拿下标。',
    steps: [
      '最大值 <code>9</code> 在下标 <code>1</code>，输出 <code>9 1</code>。'
    ],
    pitfall: '别直接把 max_element(...) 赋给 int，一定要前面加星号 * 解引用！'
  },
  {
    id: 'stl_25', cat: 'cpp_stl', type: 'output', diff: '基础',
    sub: 'string 的 push_back 和 pop_back', filename: 'str_stack.cpp',
    prompt: '把 std::string 直接当字符栈来用，运行后输出什么？',
    code: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string st;
    for (char c : string("ab#c#d")) {
        if (c == '#') { if (!st.empty()) st.pop_back(); }
        else st.push_back(c);
    }
    cout << st;
    return 0;
}`,
    options: ['ad', 'abcd', 'abd', 'd'],
    answer: 0, answerText: 'ad',
    hint: '遇到 # 就像退格键删掉前一个字符：a -> ab -> a -> ac -> a -> ad。',
    steps: [
      '<code>a</code> 入栈，<code>b</code> 入栈，<code>#</code> 弹 <code>b</code>，<code>c</code> 入栈，<code>#</code> 弹 <code>c</code>，<code>d</code> 入栈，结果 <code>"ad"</code>。'
    ],
    pitfall: '刷字符串模拟栈题（如退格字符、去相邻重复），直接用 string 当栈最后直接输出，比 stack<char> 省掉反转步骤！'
  },

  // ==================== VS 找 Bug 专练扩容 (15 题：bug_26 ~ bug_40) ====================
  {
    id: 'bug_26', cat: 'vs_bug', type: 'bug', diff: '提高',
    sub: 'vector 扩容导致已保存的元素指针悬空', filename: 'vec_realloc_bug.cpp',
    prompt: '在 push_back 大量元素后，原先保存的指针 p 突然指向失效内存，打印出垃圾值甚至崩溃！点出引发悬空的关键行！',
    vsSymptom: '打印出随机垃圾值或访问已释放的旧堆内存',
    code: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> v = {10, 20};
    int *p = &v[0];
    for (int i = 0; i < 100; i++) v.push_back(i);
    cout << *p;
    return 0;
}`,
    bugLines: [6, 7],
    options: [
      '第 6-7 行：push_back 触发 vector 扩容搬家到新内存，旧地址 p 瞬间悬空！应改存下标 idx 或扩容后再取地址',
      '第 5 行 vector 初始化不能只有 2 个元素',
      '第 8 行不能打印 *p',
      '第 7 行 push_back 不能在循环里调用'
    ],
    answer: 0, answerText: 'Bug 在第 6-7 行：vector 扩容迁移内存导致旧指针 p 悬空',
    fixDiff: {
      before: 'int *p = &v[0];\nfor (int i = 0; i < 100; i++) v.push_back(i);\ncout << *p;',
      after: 'size_t idx = 0;\nfor (int i = 0; i < 100; i++) v.push_back(i);\ncout << v[idx]; // 存下标永远不会随扩容失效'
    },
    steps: [
      '当 <code>vector</code> 容量不够时，会申请一块更大的新连续内存，把旧元素搬过去并释放旧内存。',
      '之前保存的所有元素指针、引用和迭代器都会在搬家那一刻全部失效！'
    ],
    pitfall: '只要后面还要对 vector 做 push_back，就绝对不要提前保存 &v[i] 或迭代器！'
  },
  {
    id: 'bug_27', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: '递归缺少终止条件触发 VS 栈溢出', filename: 'stack_overflow.cpp',
    prompt: '一按 F5 运行，VS 立刻中断弹出 "未经处理的异常 0xC00000FD: Stack overflow"！点出缺少出口的位置！',
    vsSymptom: '0xC00000FD: Stack overflow (栈溢出)',
    code: `#include <iostream>
int sumTo(int n) {
    return n + sumTo(n - 1);
}
int main() {
    std::cout << sumTo(5);
    return 0;
}`,
    bugLines: [2, 3],
    options: [
      '第 2-3 行递归函数没有基准终止条件（如 if (n <= 0) return 0;），无限向下调用把 1MB 栈空间撑爆了',
      '第 6 行参数 5 太大导致栈溢出',
      '第 3 行应该写成 sumTo(n + 1)',
      '第 2 行递归函数返回类型必须是 void'
    ],
    answer: 0, answerText: 'Bug 在第 2-3 行：缺少递归终止条件导致无限递归栈溢出',
    fixDiff: {
      before: 'int sumTo(int n) {\n    return n + sumTo(n - 1);\n}',
      after: 'int sumTo(int n) {\n    if (n <= 0) return 0;\n    return n + sumTo(n - 1);\n}'
    },
    steps: [
      '<code>sumTo(5) -> sumTo(4) -> ... -> sumTo(0) -> sumTo(-1) -> ...</code> 永不停止，几万层栈帧迅速耗尽 VS 默认 1MB 栈空间。'
    ],
    pitfall: '在 VS 看到异常码 0xC00000FD (Stack overflow)，只有两大元凶：① 递归没停下来；② 在函数里开了超大局部数组！'
  },
  {
    id: 'bug_28', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: '浮点数直接用 == 判等精度翻车', filename: 'float_eq_bug.cpp',
    prompt: '0.1 + 0.2 明明等于 0.3，程序跑出来却打印了 "不等"！点出出错行！',
    vsSymptom: '输出：不等（因为 0.1 + 0.2 实际约为 0.30000000000000004）',
    code: `#include <iostream>
using namespace std;
int main() {
    double a = 0.1 + 0.2;
    if (a == 0.3) cout << "相等";
    else cout << "不等";
    return 0;
}`,
    bugLines: [5],
    options: [
      '第 5 行浮点数二进制存储有微小舍入误差，不能直接 ==；应判断 fabs(a - 0.3) < 1e-9',
      '第 4 行 double 精度不够，改成 float 就相等了',
      '第 5 行 0.3 应该写成 0.30',
      '第 4 行必须写成 double a = (0.1 + 0.2);'
    ],
    answer: 0, answerText: 'Bug 在第 5 行：浮点数判等必须用差值绝对值小于极小阈值 fabs(a - b) < 1e-9',
    fixDiff: {
      before: 'if (a == 0.3) cout << "相等";',
      after: '#include <cmath>\nif (fabs(a - 0.3) < 1e-9) cout << "相等";'
    },
    steps: [
      '十进制的 0.1 和 0.2 在二进制里都是无限循环小数，相加后存在极微小的精度误差（约 <code>4e-17</code>）。',
      '判断两个浮点数相等永远写 <code>fabs(a - b) < 1e-9</code>。'
    ],
    pitfall: '做几何题、解方程或高数数值题时，绝对禁止直接拿 double 做 == 比较！'
  },
  {
    id: 'bug_29', cat: 'vs_bug', type: 'bug', diff: '提高',
    sub: '误把逻辑与 && 写成按位与 & 失去短路保护', filename: 'bit_and_crash.cpp',
    prompt: '明明在前面判断了 p != nullptr，为什么一运行还是空指针崩溃（0xC0000005）？！点出出错行！',
    vsSymptom: '引发了异常: 读取访问权限冲突 (0xC0000005)，p 是 nullptr',
    code: `#include <iostream>
int main() {
    int *p = nullptr;
    if (p != nullptr & *p == 10) {
        std::cout << "ok";
    }
    return 0;
}`,
    bugLines: [4],
    options: [
      '第 4 行少打了一个 &！单 & 是按位与，没有短路保护，两边都会求值导致强行解引用空指针 *p；应改成 &&',
      '第 3 行 nullptr 不能赋给 int*',
      '第 4 行判断空指针必须写成 p != 0',
      '第 5 行缺少 else'
    ],
    answer: 0, answerText: 'Bug 在第 4 行：误用单 & 按位与导致失去短路保护，解引用了 nullptr',
    fixDiff: {
      before: 'if (p != nullptr & *p == 10) {',
      after: 'if (p != nullptr && *p == 10) {'
    },
    steps: [
      '逻辑与 <code>&&</code> 看到左边为假就立刻停下不碰右边；按位与 <code>&</code> 会把左右两边全算一遍，直接对空指针 <code>*p</code> 解引用崩溃！'
    ],
    pitfall: '条件判断永远写双符号 && 和 ||，千万别手滑少敲一个！'
  },
  {
    id: 'bug_30', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: 'delete 释放后未置空导致悬空指针二次释放', filename: 'uaf_bug.cpp',
    prompt: '代码里同一块堆内存不小心被释放了两次，VS Debug 直接弹出堆断言崩溃！点出隐患位置！',
    vsSymptom: 'Debug Assertion Failed / Invalid address specified to RtlValidateHeap',
    code: `#include <iostream>
int main() {
    int *p = new int(5);
    delete p;
    // 中间省略几十行逻辑...
    if (p != nullptr) {
        delete p;
    }
    return 0;
}`,
    bugLines: [4, 7],
    options: [
      '第 4、7 行：delete p 只归还内存，不会自动把 p 变成 nullptr！所以 if (p != nullptr) 仍为真导致二次 delete 崩溃；应在 delete 后立刻写 p = nullptr;',
      '第 3 行 new int(5) 不能只分配一个整数',
      '第 6 行不能判断 p != nullptr',
      '第 4 行应该用 free(p)'
    ],
    answer: 0, answerText: 'Bug 在第 4 行后漏置空：delete p 不会自动把 p 清为 nullptr',
    fixDiff: {
      before: 'delete p;',
      after: 'delete p;\np = nullptr; // 释放后立刻置空，delete nullptr 是绝对安全的'
    },
    steps: [
      '<code>delete p</code> 后 <code>p</code> 仍保存原来的旧地址值（悬空指针），后面的 <code>p != nullptr</code> 检查形同虚设，触发二次释放。',
      '养成习惯：<code>delete p; p = nullptr;</code>，或者直接改用 <code>std::unique_ptr</code>。'
    ],
    pitfall: 'C++ 标准保证 delete nullptr 什么也不做完全安全，所以释放完顺手置 nullptr 是铁律！'
  },
  {
    id: 'bug_31', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: '头文件里写 using namespace std 引发命名冲突', filename: 'ns_pollute.cpp',
    prompt: '自己定义了一个全局变量 count，一编译 VS 就报 C2872 "count: 不明确的符号"！点出导致污染的源头行！',
    vsSymptom: 'error C2872: “count”: 不明确的符号（可能是 int count 或 std::count）',
    code: `#include <iostream>
#include <algorithm>
using namespace std;
int count = 0;
int main() {
    count++;
    cout << count;
    return 0;
}`,
    bugLines: [3, 4],
    options: [
      '第 3-4 行：using namespace std 把 <algorithm> 里的 std::count 也全倒进了全局作用域，与全局变量 count 重名冲突！工程中少用全局 using 或换变量名（如 cnt）',
      '第 4 行全局变量不能初始化为 0',
      '第 6 行全局变量不能用 ++',
      '第 2 行不能同时包含 <iostream> 和 <algorithm>'
    ],
    answer: 0, answerText: 'Bug 在第 3-4 行：using namespace std 与 std::count 撞名触发 C2872',
    fixDiff: {
      before: 'using namespace std;\nint count = 0;',
      after: '// 方案1：工程代码不写全局 using，显式写 std::cout\n// 方案2：刷题避开 count/max/min/left/right/next 等标准库名字，改名 cnt'
    },
    steps: [
      '常见会和 <code>std</code> 撞名的变量名：<code>count, max, min, next, prev, left, right, hash, time, map</code>。',
      '尤其是放在 <code>.h</code> 头文件里的 <code>using namespace std;</code> 会祸害整个工程！'
    ],
    pitfall: '在 VS 看到 C2872“不明确的符号”，立刻想到自己起的变量名和 std 里的函数撞车了！'
  },
  {
    id: 'bug_32', cat: 'vs_bug', type: 'bug', diff: '提高',
    sub: '基类析构函数漏写 virtual 导致子类内存泄漏', filename: 'virt_dtor_bug.cpp',
    prompt: '通过基类指针 delete 子类对象时，发现子类的 ~Derived() 根本没被调用，导致 arr 内存泄漏！点出漏写关键字的行！',
    vsSymptom: '输出只有 ~Base，~Derived 从未执行，造成内存泄漏',
    code: `#include <iostream>
class Base {
public:
    ~Base() { std::cout << "~Base "; }
};
class Derived : public Base {
    int *arr = new int[100];
public:
    ~Derived() { delete[] arr; std::cout << "~Derived "; }
};
int main() {
    Base *p = new Derived();
    delete p;
    return 0;
}`,
    bugLines: [4],
    options: [
      '第 4 行基类析构函数 ~Base() 漏写了 virtual！用 Base* delete 子类时只静态调用了 ~Base()；应改为 virtual ~Base()',
      '第 9 行 ~Derived() 里不能写 delete[]',
      '第 12 行不能用 Base* 指向 new Derived()',
      '第 13 行应该写成 delete[] p;'
    ],
    answer: 0, answerText: 'Bug 在第 4 行：多态基类析构函数必须声明为 virtual',
    fixDiff: {
      before: '~Base() { std::cout << "~Base "; }',
      after: 'virtual ~Base() { std::cout << "~Base "; }'
    },
    steps: [
      '<code>~Base()</code> 不是虚函数，因此 <code>delete p;</code> 只看指针类型 <code>Base*</code>，跳过 <code>~Derived()</code> 导致 <code>arr</code> 泄漏。',
      '加上 <code>virtual</code> 后，先调 <code>~Derived()</code> 再调 <code>~Base()</code>，干净释放。'
    ],
    pitfall: '只要一个类有虚函数或准备被继承，第一件事就是把它的析构函数标成 virtual！'
  },
  {
    id: 'bug_33', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: '二维数组做函数形参漏写列数编译报错', filename: 'mat_param_bug.c',
    prompt: '把二维数组传给函数打印，VS 直接报 C2087 "m: 缺少下标"！点出出错行！',
    vsSymptom: 'error C2087: “m”: 缺少下标',
    code: `#include <stdio.h>
void printMat(int m[][], int rows) {
    printf("%d", m[0][0]);
}
int main() {
    int a[2][3] = { {1,2,3}, {4,5,6} };
    printMat(a, 2);
    return 0;
}`,
    bugLines: [2],
    options: [
      '第 2 行二维数组做形参可以省行数，但必须写明列数（int m[][3]），否则编译器不知道每行跨几个 int！',
      '第 7 行传参必须写 printMat(&a, 2)',
      '第 2 行不能把 int rows 放在数组后面',
      '第 6 行不能同时初始化两行'
    ],
    answer: 0, answerText: 'Bug 在第 2 行：二维数组形参必须指定列数 m[][3]',
    fixDiff: {
      before: 'void printMat(int m[][], int rows) {',
      after: 'void printMat(int m[][3], int rows) {'
    },
    steps: [
      '编译器算 <code>m[i][j]</code> 的地址需要公式 <code>基址 + (i * 列数 + j) * sizeof(int)</code>，不知道列数就无法编译！'
    ],
    pitfall: 'C++ 中传动态二维矩阵直接用 const vector<vector<int>>& m，彻底告别固定列数限制！'
  },
  {
    id: 'bug_34', cat: 'vs_bug', type: 'bug', diff: '提高',
    sub: 'static 静态成员变量只在类内声明未在类外定义（LNK2001）', filename: 'static_lnk2001.cpp',
    prompt: '单文件编译没语法错，一生成解决方案 VS 就报红色链接错误 LNK2001！点出缺了什么！',
    vsSymptom: 'error LNK2001: 无法解析的外部符号 "public: static int App::cnt"',
    code: `#include <iostream>
class App {
public:
    static int cnt;
};
int main() {
    App::cnt = 1;
    std::cout << App::cnt;
    return 0;
}`,
    bugLines: [4],
    options: [
      '第 4 行类内 static int cnt; 只是声明不分配内存！必须在类外加上定义 int App::cnt = 0;（或 C++17 写 inline static int cnt = 0;）',
      '第 7 行不能用 App::cnt 访问静态变量',
      '第 4 行静态变量不能放在 public 里',
      '第 8 行 cout 不能打印静态成员'
    ],
    answer: 0, answerText: 'Bug 在第 4 行：非 inline 静态成员变量缺少类外定义引发 LNK2001',
    fixDiff: {
      before: 'class App {\npublic:\n    static int cnt;\n};',
      after: 'class App {\npublic:\n    static int cnt;\n};\nint App::cnt = 0; // 或 C++17 类内直接写 inline static int cnt = 0;'
    },
    steps: [
      'C++17 之前，类里的 <code>static</code> 数据成员仅仅是声明，必须在类外某个 <code>.cpp</code> 里分配一次实体空间。'
    ],
    pitfall: '看到 LNK2001 指向某个类的 static 成员，第一时间去 .cpp 里补上 类型 类名::成员名 = 初值;！'
  },
  {
    id: 'bug_35', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: 'const 成员函数内尝试修改成员变量（C3490）', filename: 'const_fn_mod.cpp',
    prompt: 'VS 编译直接红线报错 C3490 "由于正在通过常量对象访问，因此无法修改 count"！点出出错行！',
    vsSymptom: 'error C3490: 由于正在通过常量对象访问，因此无法修改“count”',
    code: `#include <iostream>
class Box {
    int count = 0;
public:
    int next() const {
        count++;
        return count;
    }
};`,
    bugLines: [5, 6],
    options: [
      '第 5-6 行：next() 末尾加了 const 承诺不修改对象状态，函数体内却改了 count；若需修改成员应去掉 const（或将 count 标为 mutable）',
      '第 3 行成员变量不能写 = 0',
      '第 7 行 const 函数不能有返回值',
      '第 6 行应该写成 this.count++'
    ],
    answer: 0, answerText: 'Bug 在第 5-6 行：const 成员函数内禁止修改普通成员变量',
    fixDiff: {
      before: 'int next() const {\n    count++;\n    return count;\n}',
      after: 'int next() {\n    count++;\n    return count;\n}'
    },
    steps: [
      '在 <code>const</code> 成员函数里，<code>this</code> 指向常量对象，修改普通成员 <code>count</code> 违反了只读承诺。'
    ],
    pitfall: '写成员函数前先问自己：它会改成员变量吗？不改就加 const，要改就别加 const。'
  },
  {
    id: 'bug_36', cat: 'vs_bug', type: 'bug', diff: '提高',
    sub: '遍历 map 时 erase 后继续 ++it 触发崩溃', filename: 'map_erase_bug.cpp',
    prompt: '想把 map 里值为 0 的条目全删掉，VS Debug 立刻断言崩溃 "map/set iterator not incrementable"！点出出错行！',
    vsSymptom: 'Debug Assertion Failed: map/set iterator not incrementable',
    code: `#include <iostream>
#include <map>
using namespace std;
int main() {
    map<int, int> mp = { {1, 0}, {2, 5}, {3, 0} };
    for (auto it = mp.begin(); it != mp.end(); ++it) {
        if (it->second == 0) {
            mp.erase(it);
        }
    }
    return 0;
}`,
    bugLines: [6, 8],
    options: [
      '第 6、8 行：mp.erase(it) 让当前迭代器 it 立刻失效，随后 for 里的 ++it 崩溃！应改为 it = mp.erase(it) 并在未删除时才 ++it',
      '第 7 行应该写 it.second 而不是 it->second',
      '第 5 行 map 不能存值为 0 的项',
      'map 不支持用迭代器删除'
    ],
    answer: 0, answerText: 'Bug 在第 6、8 行：map.erase(it) 使 it 失效，不能再 ++it',
    fixDiff: {
      before: 'for (auto it = mp.begin(); it != mp.end(); ++it) {\n    if (it->second == 0) mp.erase(it);\n}',
      after: 'for (auto it = mp.begin(); it != mp.end(); ) {\n    if (it->second == 0) it = mp.erase(it);\n    else ++it;\n}'
    },
    steps: [
      '虽然 <code>map</code> 删除一个节点不影响其他节点迭代器，但被删掉的那个 <code>it</code> 本身已经失效了！',
      'C++11 起 <code>mp.erase(it)</code> 直接返回指向下一个元素的有效迭代器，统一用 <code>it = c.erase(it)</code> 接住即可。'
    ],
    pitfall: '无论 vector、list、set 还是 map，边遍历边删除的万能安全写法都是 it = c.erase(it) + else ++it！'
  },
  {
    id: 'bug_37', cat: 'vs_bug', type: 'bug', diff: '提高',
    sub: '带参宏 MAX(a++, b++) 参数副作用执行两次！', filename: 'macro_side.c',
    prompt: '只想求两个数最大值，结果变量 b 被悄悄多加了一次变成 7！点出罪魁祸首行！',
    vsSymptom: '输出 m=6, a=4, b=7（本来期望 b 只加一次变成 6）',
    code: `#include <stdio.h>
#define MAX(x, y) ((x) > (y) ? (x) : (y))
int main() {
    int a = 3, b = 5;
    int m = MAX(a++, b++);
    printf("m=%d a=%d b=%d", m, a, b);
    return 0;
}`,
    bugLines: [2, 5],
    options: [
      '第 2、5 行：宏文本展开成了 ((a++) > (b++) ? (a++) : (b++))，较大的 b++ 被执行了两次！应改用 C++ inline 函数或 std::max',
      '第 2 行括号加得太多了',
      '第 5 行不能把变量传给宏',
      '第 6 行 printf 顺序写反了'
    ],
    answer: 0, answerText: 'Bug 在第 2、5 行：宏展开导致参数 b++ 被求值两次',
    fixDiff: {
      before: '#define MAX(x, y) ((x) > (y) ? (x) : (y))\nint m = MAX(a++, b++);',
      after: '// C++ 直接用 std::max(a++, b++)，或封装成 inline 函数（参数只求值一次）'
    },
    steps: [
      '宏展开后：<code>(3 > 5)</code> 为假（此时 <code>a=4, b=6</code>），接着走冒号右侧又执行了一次 <code>b++</code>（返回 <code>6</code>，同时 <code>b</code> 变成 <code>7</code>）！'
    ],
    pitfall: '即使给宏加满了括号，也防不住带 ++ / 函数调用的实参被多次求值，所以 C++ 尽量告别函数宏！'
  },
  {
    id: 'bug_38', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: '返回局部 string 的 c_str() 指针导致悬空', filename: 'cstr_dangling.cpp',
    prompt: '函数返回了局部 string 的 c_str()，打印出来是乱码或空串！点出出错行！',
    vsSymptom: '输出乱码、空内容或运行时崩溃',
    code: `#include <iostream>
#include <string>
using namespace std;
const char* getGreeting() {
    string s = "Hello VS";
    return s.c_str();
}
int main() {
    cout << getGreeting();
    return 0;
}`,
    bugLines: [6],
    options: [
      '第 6 行 s 是局部 string，函数返回时 s 被析构释放，其内部缓冲区指针 c_str() 立刻失效！应直接返回 std::string',
      '第 5 行 string 不能赋值为 "Hello VS"',
      '第 9 行 cout 不能打印 const char*',
      '第 4 行返回值不能加 const'
    ],
    answer: 0, answerText: 'Bug 在第 6 行：局部 string 销毁后其 c_str() 指针悬空',
    fixDiff: {
      before: 'const char* getGreeting() {\n    string s = "Hello VS";\n    return s.c_str();\n}',
      after: 'string getGreeting() {\n    string s = "Hello VS";\n    return s;\n}'
    },
    steps: [
      '<code>s.c_str()</code> 借用的是 <code>s</code> 内部维护的字符缓冲，函数一退出 <code>~string()</code> 就把内存回收了。',
      '直接按值返回 <code>std::string</code> 既安全，现代编译器还会用 RVO 优化成零拷贝！'
    ],
    pitfall: '永远不要把局部 std::string 的 c_str() 或局部 std::vector 的 data() 返回给函数外部！'
  },
  {
    id: 'bug_39', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: 'strcpy 目标数组空间不足引发缓冲区溢出', filename: 'strcpy_oob.c',
    prompt: '把一段长字符串拷进只有 4 字节的数组，VS Debug 直接弹出 Stack corrupted 崩溃！点出越界行！',
    vsSymptom: 'Run-Time Check Failure #2 - Stack around the variable \'dst\' was corrupted.',
    code: `#define _CRT_SECURE_NO_WARNINGS
#include <stdio.h>
#include <string.h>
int main() {
    char dst[4];
    strcpy(dst, "VisualStudio");
    printf("%s", dst);
    return 0;
}`,
    bugLines: [5, 6],
    options: [
      '第 5-6 行："VisualStudio" 需要 13 字节（含 \\0），dst 只开了 4 字节导致严重栈缓冲区溢出！应开足空间或改用 C++ std::string',
      '第 6 行 strcpy 两个参数写反了',
      '第 5 行 dst 没有赋初值所以不能拷贝',
      '第 1 行宏写错了'
    ],
    answer: 0, answerText: 'Bug 在第 5-6 行：目标缓冲区 dst[4] 装不下 13 字节字符串导致栈溢出',
    fixDiff: {
      before: 'char dst[4];\nstrcpy(dst, "VisualStudio");',
      after: 'char dst[32];\nstrcpy_s(dst, sizeof(dst), "VisualStudio"); // 或在 C++ 直接用 std::string dst = "VisualStudio";'
    },
    steps: [
      '<code>strcpy</code> 不检查目标数组有多大，一路往后写 13 字节直接踩烂后面的栈内存。',
      '这也是 Visual Studio 默认用 C4996 劝你改用 <code>strcpy_s</code> 或 <code>std::string</code> 的真正原因！'
    ],
    pitfall: 'VS 提示 C4996 不是故意刁难你，而是提醒传统 strcpy/gets 极易写出缓冲区溢出漏洞。'
  },
  {
    id: 'bug_40', cat: 'vs_bug', type: 'bug', diff: '基础',
    sub: '忘记包含对应头文件导致 VS 报 C2065 / C3861', filename: 'missing_hdr.cpp',
    prompt: '在 Visual Studio 里调用 std::sort 时报红色错误 "找不到标识符 sort"，点出缺失头文件的位置！',
    vsSymptom: 'error C3861: “sort”: 找不到标识符',
    code: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> v = {3, 1, 2};
    sort(v.begin(), v.end());
    cout << v[0];
    return 0;
}`,
    bugLines: [2, 6],
    options: [
      '第 2、6 行：std::sort 定义在 <algorithm> 头文件中，VS 不会自动帮你间接包含它！应在顶部补上 #include <algorithm>',
      '第 6 行 sort 应该写成 v.sort()',
      '第 5 行 vector 不能用 3 个数初始化',
      '第 3 行不能写 using namespace std;'
    ],
    answer: 0, answerText: 'Bug：缺少 #include <algorithm> 头文件',
    fixDiff: {
      before: '#include <iostream>\n#include <vector>',
      after: '#include <iostream>\n#include <vector>\n#include <algorithm>'
    },
    steps: [
      '有些竞赛模板写 <code>&lt;bits/stdc++.h&gt;</code>（这是 GCC 专属的万能头），<strong>Visual Studio 默认不自带这个文件</strong>！',
      '在 VS 里必须按需写清标准头文件：<code>&lt;algorithm&gt;</code>（sort/reverse/min/max）、<code>&lt;string&gt;</code>、<code>&lt;numeric&gt;</code>（accumulate）、<code>&lt;cmath&gt;</code>。'
    ],
    pitfall: '在 VS 看到某个 STL 函数“找不到标识符”，99% 是忘了 #include 对应的标准头文件！'
  }
];
