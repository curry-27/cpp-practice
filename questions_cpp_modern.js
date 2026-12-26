// C++ 现代基础与核心题库（引用与基础、类与对象、常用 STL）
window.CPP_QUESTIONS_MODERN = [
  // ==================== 4. C++ 引用与基础 (cpp_ref) ====================
  {
    id: 'ref_01',
    cat: 'cpp_ref',
    type: 'output',
    diff: '基础',
    sub: '引用就是原变量的别名',
    filename: 'ref_alias.cpp',
    prompt: '下面 C++ 引用代码运行后输出什么？',
    code: `#include <iostream>
using namespace std;
int main() {
    int a = 10, b = 20;
    int &r = a;
    r = b;
    r += 5;
    cout << a << " " << b;
    return 0;
}`,
    options: ['25 20', '10 25', '20 25', '15 20'],
    answer: 0,
    answerText: '25 20',
    hint: '引用一旦绑定了 a 就终身不能改绑！r = b 只是把 b 的值赋给 a，并不是让 r 改去引用 b。',
    trace: [
      { step: 'int &r = a', state: 'r 绑定为 a 的别名（同一块内存）' },
      { step: 'r = b', state: '等价于 a = b，此时 a 变成 20，r 依然绑定 a' },
      { step: 'r += 5', state: '等价于 a += 5 -> a=25，b 始终是 20' }
    ],
    steps: [
      '引用在初始化时绑定 <code>a</code> 后，永远不能改指向别的变量。',
      '<code>r = b</code> 执行的是普通赋值，把 <code>20</code> 写入 <code>a</code>；接着 <code>r += 5</code> 让 <code>a</code> 变成 <code>25</code>，而 <code>b</code> 没动。'
    ],
    pitfall: '记住引用“从一而终”：初始化时必须绑定对象，后续所有 = 都是改值，不是改绑定！'
  },
  {
    id: 'ref_02',
    cat: 'cpp_ref',
    type: 'output',
    diff: '基础',
    sub: '引用传参 vs 值传参交换变量',
    filename: 'ref_swap.cpp',
    prompt: '调用 swapVal 和 swapRef 后，输出结果是？',
    code: `#include <iostream>
using namespace std;
void swapVal(int x, int y)  { int t = x; x = y; y = t; }
void swapRef(int &x, int &y){ int t = x; x = y; y = t; }
int main() {
    int a = 3, b = 8;
    swapVal(a, b);
    cout << a << "," << b << " ";
    swapRef(a, b);
    cout << a << "," << b;
    return 0;
}`,
    options: ['3,8 8,3', '8,3 3,8', '3,8 3,8', '8,3 8,3'],
    answer: 0,
    answerText: '3,8 8,3',
    hint: '值传参只交换了形参副本；引用传参直接操作实参本体。',
    steps: [
      '<code>swapVal(a, b)</code> 拷贝了 <code>a</code> 和 <code>b</code>，函数结束后原变量仍是 <code>3,8</code>。',
      '<code>swapRef(a, b)</code> 通过引用直接互换了 <code>a</code> 和 <code>b</code>，输出 <code>8,3</code>。'
    ],
    pitfall: '在 C++ 中需要修改调用方变量时，优先用引用 T&，比 C 语言的指针更安全简洁（不用担心空指针）。'
  },
  {
    id: 'ref_03',
    cat: 'cpp_ref',
    type: 'output',
    diff: '提高',
    sub: 'const 引用可绑定临时值与类型转换',
    filename: 'const_ref.cpp',
    prompt: '以下 4 行代码中，哪一行在 VS 中会直接【编译报错】？',
    code: `int x = 10;
double d = 3.14;
// A: const int &r1 = 100;
// B: const int &r2 = x + 5;
// C: const int &r3 = d;
// D: int &r4 = x + 5;`,
    options: [
      'A：const 引用不能绑定字面量 100',
      'B：const 引用不能绑定表达式',
      'C：const int& 不能绑定 double',
      'D：非 const 左值引用不能绑定临时右值 x + 5'
    ],
    answer: 3,
    noShuffle: true,
    answerText: 'D：非 const 左值引用不能绑定临时右值 x + 5',
    hint: 'x + 5 算完是一个马上销毁的临时值，非 const 引用不允许绑定临时值，但 const 引用可以延长临时值寿命。',
    steps: [
      'A、B、C 都是 <code>const int&</code>，C++ 允许常量引用绑定字面量、表达式结果以及隐式转换产生的临时 <code>int</code>。',
      'D 是普通的非 <code>const</code> 引用 <code>int&</code>，不能绑定临时右值 <code>x + 5</code>，VS 直接报 C2440/无法绑定。'
    ],
    pitfall: '写只读函数参数（比如 void print(const string& s)）一定要加 const，否则传 "hello" 字面量都会编译不过！'
  },
  {
    id: 'ref_04',
    cat: 'cpp_ref',
    type: 'output',
    diff: '基础',
    sub: '函数重载与默认参数匹配',
    filename: 'overload_def.cpp',
    prompt: '下面代码运行后的输出是什么？',
    code: `#include <iostream>
using namespace std;
int calc(int a, int b = 10) { return a + b; }
double calc(double a, double b) { return a * b; }
int main() {
    cout << calc(5) << " " << calc(2.0, 3.5);
    return 0;
}`,
    options: ['15 7', '5 7', '编译报错：重载二义性', '15 5.5'],
    answer: 0,
    answerText: '15 7',
    hint: '第一个调用只传 1 个 int，走默认参数 b=10；第二个传 2 个 double，精准匹配第二个重载。',
    steps: [
      '<code>calc(5)</code> 匹配 <code>calc(int, int=10)</code>，计算 <code>5 + 10 = 15</code>。',
      '<code>calc(2.0, 3.5)</code> 两个实参都是 <code>double</code>，精确匹配第二个函数，计算 <code>2.0 * 3.5 = 7</code>。'
    ],
    pitfall: '注意：如果再多写一个单参数 int calc(int a)，调用 calc(5) 就会立刻触发“重载调用不明确”的二义性报错！'
  },
  {
    id: 'ref_05',
    cat: 'cpp_ref',
    type: 'output',
    diff: '基础',
    sub: '范围 for 中值拷贝 vs 引用修改',
    filename: 'range_for.cpp',
    prompt: '下面两个范围 for 循环执行完后，输出结果是什么？',
    code: `#include <iostream>
using namespace std;
int main() {
    int a[3] = {1, 2, 3};
    for (int x : a)  x *= 10;
    for (int &x : a) x += 1;
    cout << a[0] << " " << a[2];
    return 0;
}`,
    options: ['2 4', '11 31', '1 3', '10 30'],
    answer: 0,
    answerText: '2 4',
    hint: '第一个循环没写 &，x 只是元素副本；第二个循环写了 &，才会真改数组。',
    steps: [
      '<code>for (int x : a)</code> 每次把数组元素拷贝给局部变量 <code>x</code>，<code>x *= 10</code> 不影响原数组 <code>a</code>。',
      '<code>for (int &x : a)</code> 用引用直接改元素，<code>a</code> 变成 <code>{2, 3, 4}</code>，输出 <code>2 4</code>。'
    ],
    pitfall: '用范围 for 遍历大对象（如 string、struct）时：只读就写 const auto& x，要改就写 auto& x，别白白拷贝！'
  },
  {
    id: 'ref_06',
    cat: 'cpp_ref',
    type: 'output',
    diff: '基础',
    sub: 'auto 类型推导会剥离引用与顶层 const',
    filename: 'auto_deduce.cpp',
    prompt: '下面代码中 auto 推导出的变量 y 是值拷贝还是引用？最终输出是什么？',
    code: `#include <iostream>
using namespace std;
int main() {
    int a = 5;
    int &r = a;
    auto y = r;
    auto &z = r;
    y = 100;
    z = 200;
    cout << a << " " << y;
    return 0;
}`,
    options: ['200 100', '100 100', '5 100', '200 200'],
    answer: 0,
    answerText: '200 100',
    hint: '单纯写 auto 会自动去掉引用属性，推导成普通 int；想保持引用必须显式写 auto&。',
    steps: [
      '<code>auto y = r;</code> 推导出 <code>int y</code>（值拷贝），改 <code>y = 100</code> 不影响 <code>a</code>。',
      '<code>auto &z = r;</code> 推导出 <code>int &z</code>（引用 <code>a</code>），改 <code>z = 200</code> 把 <code>a</code> 改成了 <code>200</code>。'
    ],
    pitfall: '用 auto 接函数返回的引用时，忘了加 & 就会悄悄发生一次深拷贝。'
  },
  {
    id: 'ref_07',
    cat: 'cpp_ref',
    type: 'output',
    diff: '提高',
    sub: '函数返回引用作为左值赋值',
    filename: 'return_ref.cpp',
    prompt: '函数 getMax 返回了较大元素的引用，运行后输出什么？',
    code: `#include <iostream>
using namespace std;
int& getMax(int &x, int &y) {
    return (x > y) ? x : y;
}
int main() {
    int a = 4, b = 9;
    getMax(a, b) = 0;
    cout << a << " " << b;
    return 0;
}`,
    options: ['4 0', '0 9', '4 9', '编译报错：函数调用不能放在等号左边'],
    answer: 0,
    answerText: '4 0',
    hint: '返回引用的函数调用表达式本身就是左值，可以直接被赋值！',
    steps: [
      '因为 <code>b = 9 > a = 4</code>，<code>getMax(a, b)</code> 返回的是变量 <code>b</code> 的引用。',
      '<code>getMax(a, b) = 0;</code> 直接把 <code>b</code> 赋值为 <code>0</code>，最终输出 <code>4 0</code>。'
    ],
    pitfall: '可以返回传入的引用参数或成员变量引用，但绝对禁止返回函数内部局部变量的引用（悬空引用）！'
  },
  {
    id: 'ref_08',
    cat: 'cpp_ref',
    type: 'output',
    diff: '基础',
    sub: 'new / delete 动态内存与初始化',
    filename: 'new_init.cpp',
    prompt: '下面代码中 p1 和 p2 用不同的括号初始化堆内存，输出什么？',
    code: `#include <iostream>
using namespace std;
int main() {
    int *p1 = new int(7);
    int *p2 = new int[4]{1, 2};
    cout << *p1 << " " << p2[1] << " " << p2[3];
    delete p1;
    delete[] p2;
    return 0;
}`,
    options: ['7 2 0', '7 2 随机值', '编译报错', '0 2 0'],
    answer: 0,
    answerText: '7 2 0',
    hint: 'new int(7) 申请单个 int 并赋初值 7；new int[4]{1, 2} 申请 4 个 int 数组，未写到的后两位自动补 0。',
    steps: [
      '<code>new int(7)</code> 在堆上分配 1 个 <code>int</code>，值为 <code>7</code>。',
      '<code>new int[4]{1, 2}</code> 分配 4 元素数组，后两个自动值初始化为 <code>0</code>，故 <code>p2[3] == 0</code>。',
      '释放时单个对象配 <code>delete</code>，数组配 <code>delete[]</code>，完全规范。'
    ],
    pitfall: '千万分清 new int(4)（1 个值为 4 的 int）和 new int[4]（4 个 int 的数组）！日常在 C++ 里更推荐直接用 vector。'
  },
  {
    id: 'ref_09',
    cat: 'cpp_ref',
    type: 'output',
    diff: '基础',
    sub: 'nullptr 与函数重载消除 NULL 歧义',
    filename: 'nullptr_overload.cpp',
    prompt: '在 C++11 及以上版本的 VS 中，下面代码输出什么？',
    code: `#include <iostream>
using namespace std;
void f(int x)  { cout << "INT "; }
void f(int *p) { cout << "PTR "; }
int main() {
    f(0);
    f(nullptr);
    return 0;
}`,
    options: ['INT PTR ', 'PTR PTR ', 'INT INT ', '编译报错'],
    answer: 0,
    answerText: 'INT PTR ',
    hint: '0 是 int 类型，nullptr 是专用的空指针类型 nullptr_t。',
    steps: [
      '<code>f(0)</code> 精确匹配 <code>void f(int)</code>，打印 <code>INT </code>。',
      '<code>f(nullptr)</code> 精确匹配指针重载 <code>void f(int*)</code>，打印 <code>PTR </code>。'
    ],
    pitfall: '在 C++ 中 NULL 往往就是宏 0，写 f(NULL) 会误调成 f(int)！写 C++ 代码一律用 nullptr 表示空指针。'
  },
  {
    id: 'ref_10',
    cat: 'cpp_ref',
    type: 'output',
    diff: '基础',
    sub: 'namespace 命名空间作用域解析',
    filename: 'ns_scope.cpp',
    prompt: '下面代码中全局、命名空间和局部都有同名变量 x，输出什么？',
    code: `#include <iostream>
int x = 1;
namespace A { int x = 2; }
int main() {
    int x = 3;
    std::cout << x << " " << ::x << " " << A::x;
    return 0;
}`,
    options: ['3 1 2', '3 3 2', '1 1 2', '编译报错：x 重定义'],
    answer: 0,
    answerText: '3 1 2',
    hint: '直接写 x 找最近局部变量，::x 表示强制访问全局作用域，A::x 访问命名空间 A。',
    steps: [
      '<code>x</code> 命中 <code>main</code> 内部的局部变量 <code>3</code>。',
      '<code>::x</code> 前面不写名字表示全局命名空间，拿到 <code>1</code>；<code>A::x</code> 拿到 <code>2</code>。'
    ],
    pitfall: '头文件 (.h) 中千万不要写 using namespace std;，否则会把命名空间污染扩散到所有包含它的 .cpp 文件。'
  },

  // ==================== 5. 类与对象 (cpp_oop) ====================
  {
    id: 'oop_01',
    cat: 'cpp_oop',
    type: 'output',
    diff: '基础',
    sub: '局部对象构造与析构的逆序规律',
    filename: 'ctor_dtor.cpp',
    prompt: '下面代码运行后的完整输出是什么？',
    code: `#include <iostream>
using namespace std;
class Box {
    int id;
public:
    Box(int i) : id(i) { cout << "C" << id << " "; }
    ~Box() { cout << "D" << id << " "; }
};
int main() {
    Box b1(1);
    {
        Box b2(2);
    }
    Box b3(3);
    return 0;
}`,
    options: ['C1 C2 D2 C3 D3 D1 ', 'C1 C2 C3 D3 D2 D1 ', 'C1 C2 D2 C3 D1 D3 ', 'C1 C2 D1 C3 D2 D3 '],
    answer: 0,
    answerText: 'C1 C2 D2 C3 D3 D1 ',
    hint: '离开大括号作用域时局部对象立刻析构；同一作用域内“先构造的后析构（栈顺序）”。',
    trace: [
      { step: 'Box b1(1)', state: '输出 C1' },
      { step: '进入内层块 -> b2(2)', state: '输出 C2；离开内层 } 时 b2 立刻析构，输出 D2' },
      { step: 'Box b3(3)', state: '输出 C3' },
      { step: 'main 结束', state: '先析构后创建的 b3 (D3)，再析构 b1 (D1)' }
    ],
    steps: [
      '<code>b1</code> 构造打印 <code>C1</code>；内层块中 <code>b2</code> 构造打印 <code>C2</code>，出内层花括号马上析构打印 <code>D2</code>。',
      '接着 <code>b3</code> 构造打印 <code>C3</code>；<code>main</code> 返回时按栈的“后进先出”顺序依次析构 <code>b3</code>、<code>b1</code>，打印 <code>D3 D1</code>。'
    ],
    pitfall: '牢记“先建后拆”：析构顺序永远和构造顺序完全相反，这就是 RAII 自动管理资源的底层保障。'
  },
  {
    id: 'oop_02',
    cat: 'cpp_oop',
    type: 'output',
    diff: '提高',
    sub: '初始化列表按成员声明顺序执行',
    filename: 'init_order.cpp',
    prompt: '仔细看初始化列表和成员声明顺序！这段代码输出什么？',
    code: `#include <iostream>
using namespace std;
class Pair {
    int a;
    int b;
public:
    Pair(int v) : b(v), a(b + 1) {}
    void show() { cout << a << " " << b; }
};
int main() {
    Pair p(10);
    p.show();
    return 0;
}`,
    options: ['a 是未定义垃圾值，b 是 10', '11 10', '10 11', '编译直接报错'],
    answer: 0,
    answerText: 'a 是未定义垃圾值，b 是 10',
    hint: '初始化列表里的顺序说了不算！真正起作用的是类里面成员变量【声明】的先后顺序！',
    steps: [
      '类中先声明 <code>int a;</code> 再声明 <code>int b;</code>，因此哪怕列表里把 <code>b(v)</code> 写在前面，编译器依然会先初始化 <code>a(b + 1)</code>。',
      '初始化 <code>a</code> 时，<code>b</code> 还没初始化（里面是未定义垃圾值），所以 <code>a</code> 会拿到垃圾值，随后 <code>b</code> 才被赋为 <code>10</code>。'
    ],
    pitfall: '初始化列表一定要严格按照类内成员声明的顺序去写，且尽量不要让成员初始化互相依赖。'
  },
  {
    id: 'oop_03',
    cat: 'cpp_oop',
    type: 'output',
    diff: '提高',
    sub: '默认拷贝构造的浅拷贝问题',
    filename: 'shallow_copy.cpp',
    prompt: '下面类没写拷贝构造函数，只用编译器默认的浅拷贝。运行后输出什么？',
    code: `#include <iostream>
using namespace std;
class Holder {
public:
    int *p;
    Holder(int v) { p = new int(v); }
};
int main() {
    Holder h1(10);
    Holder h2 = h1;
    *h2.p = 99;
    cout << *h1.p << " " << *h2.p;
    delete h1.p;
    return 0;
}`,
    options: ['99 99', '10 99', '10 10', '编译报错'],
    answer: 0,
    answerText: '99 99',
    hint: '默认拷贝构造只把指针地址值复制了一份，h1.p 和 h2.p 指向堆上同一个 int！',
    trace: [
      { step: 'Holder h1(10)', state: '堆上分配地址 0x100，存值 10；h1.p = 0x100' },
      { step: 'Holder h2 = h1', state: '浅拷贝：h2.p 也变成 0x100（共用同一块内存）' },
      { step: '*h2.p = 99', state: '把 0x100 改成 99，所以 *h1.p 也变成 99' }
    ],
    steps: [
      '编译器自动生成的拷贝构造函数按成员逐字节拷贝，因此 <code>h2.p</code> 和 <code>h1.p</code> 保存了同一个堆地址。',
      '修改 <code>*h2.p = 99</code> 会同步改变 <code>*h1.p</code>，输出 <code>99 99</code>。',
      '如果类还写了 <code>~Holder() { delete p; }</code>，离开 <code>main</code> 时同一块地址会被 <code>delete</code> 两次直接崩溃！'
    ],
    pitfall: '类里只要手动管了 new 出来的指针，就必须自己写深拷贝构造、拷贝赋值和析构（三法则），或直接改用 vector / 智能指针。'
  },
  {
    id: 'oop_04',
    cat: 'cpp_oop',
    type: 'output',
    diff: '基础',
    sub: 'static 静态成员变量被所有对象共享',
    filename: 'static_member.cpp',
    prompt: '下面代码中所有对象共享一个静态成员 count，输出是什么？',
    code: `#include <iostream>
using namespace std;
class Item {
public:
    static int count;
    Item()  { count++; }
    ~Item() { count--; }
};
int Item::count = 0;
int main() {
    Item a, b;
    { Item c; cout << Item::count << " "; }
    cout << Item::count;
    return 0;
}`,
    options: ['3 2', '3 3', '2 2', '1 0'],
    answer: 0,
    answerText: '3 2',
    hint: 'a、b 构造使 count=2；块内 c 构造变 3，出块 c 析构减回 2。',
    steps: [
      '创建 <code>a</code> 和 <code>b</code> 后，<code>Item::count == 2</code>。',
      '内层块创建 <code>c</code>，<code>count</code> 变成 <code>3</code> 并打印；离开内层块时 <code>c</code> 析构，<code>count</code> 减回 <code>2</code>。'
    ],
    pitfall: '非 const 静态成员变量必须在类内声明、在类外 .cpp 中定义一次（int Item::count = 0;），否则会报 LNK2001！'
  },
  {
    id: 'oop_05',
    cat: 'cpp_oop',
    type: 'output',
    diff: '基础',
    sub: 'const 对象只能调用 const 成员函数',
    filename: 'const_method.cpp',
    prompt: '下面代码中 main 里有两行调用，VS 编译时会怎样？',
    code: `class Counter {
    int n = 5;
public:
    int getA() { return n; }
    int getB() const { return n; }
};
int main() {
    const Counter c;
    int x = c.getB(); // 行 1
    int y = c.getA(); // 行 2
}`,
    options: ['行 1 合法，行 2 编译报错（不能把 const 对象传给非 const this）', '两行都合法，因为 getA 也没改 n', '两行都编译报错', '行 1 报错，行 2 合法'],
    answer: 0,
    answerText: '行 1 合法，行 2 编译报错',
    hint: '编译器不看你函数体里改没改 n，只看函数签名末尾有没有写 const！',
    steps: [
      '<code>c</code> 是 <code>const Counter</code>，它的 <code>this</code> 指针类型是 <code>const Counter*</code>。',
      '<code>getA()</code> 末尾没加 <code>const</code>，要求非 const <code>this</code>，因此在行 2 触发编译报错。'
    ],
    pitfall: '凡是只读取成员、不修改对象状态的成员函数（如 getX / size / print），养成习惯在括号后一律加上 const！'
  },
  {
    id: 'oop_06',
    cat: 'cpp_oop',
    type: 'output',
    diff: '基础',
    sub: 'this 指针实现链式调用',
    filename: 'this_chain.cpp',
    prompt: '下面代码通过返回 *this 支持链式调用，最终输出什么？',
    code: `#include <iostream>
using namespace std;
class Calc {
    int val;
public:
    Calc(int v = 0) : val(v) {}
    Calc& add(int x) { val += x; return *this; }
    Calc& mul(int x) { val *= x; return *this; }
    int get() const { return val; }
};
int main() {
    Calc c(2);
    cout << c.add(3).mul(4).add(1).get();
    return 0;
}`,
    options: ['21', '15', '11', '20'],
    answer: 0,
    answerText: '21',
    hint: '按从左到右顺序依次操作同一个对象 c：(2 + 3) * 4 + 1。',
    steps: [
      '<code>c</code> 初值为 <code>2</code>；<code>add(3)</code> 后变为 <code>5</code> 并返回 <code>c</code> 自身引用。',
      '继续 <code>mul(4)</code> 变为 <code>20</code>，再 <code>add(1)</code> 变为 <code>21</code>。'
    ],
    pitfall: '链式调用必须返回 Calc&（引用）；如果忘了写 & 返回值拷贝，后面的修改全改在了临时副本上，原对象 c 不会变！'
  },
  {
    id: 'oop_07',
    cat: 'cpp_oop',
    type: 'output',
    diff: '提高',
    sub: '拷贝构造函数何时被触发',
    filename: 'copy_trigger.cpp',
    prompt: '下面代码运行后，Copy 一共打印了几次？',
    code: `#include <iostream>
using namespace std;
class A {
public:
    A() {}
    A(const A&) { cout << "Copy "; }
    A& operator=(const A&) { cout << "Assign "; return *this; }
};
void passByVal(A obj) {}
int main() {
    A x;
    A y = x;
    y = x;
    passByVal(x);
    return 0;
}`,
    options: ['2 次（A y = x 和 passByVal(x)）', '3 次（全部触发拷贝构造）', '1 次（只有 passByVal(x)）', '0 次'],
    answer: 0,
    answerText: '2 次（A y = x 和 passByVal(x)）',
    hint: '新建对象时用 = 调拷贝构造；已存在对象再用 = 调的是赋值运算符 operator=！',
    steps: [
      '<code>A y = x;</code> 是在<strong>创建新对象 y</strong>，调用拷贝构造（第 1 次 Copy）。',
      '<code>y = x;</code> 中 <code>y</code> 早已存在，调用的是拷贝赋值 <code>operator=</code>（打印 Assign）。',
      '<code>passByVal(x)</code> 按值传参会构造形参副本，调用拷贝构造（第 2 次 Copy）。'
    ],
    pitfall: '区分“定义时初始化（调构造）”和“已存在对象赋值（调 operator=）”是期末和考研常考点。'
  },
  {
    id: 'oop_08',
    cat: 'cpp_oop',
    type: 'output',
    diff: '基础',
    sub: '运算符重载与友元输出',
    filename: 'op_overload.cpp',
    prompt: '下面自定义了 Vec2 的 + 运算符，运行输出是什么？',
    code: `#include <iostream>
using namespace std;
struct Vec2 {
    int x, y;
    Vec2 operator+(const Vec2& o) const {
        return { x + o.x, y + o.y };
    }
};
int main() {
    Vec2 a{1, 2}, b{3, 5};
    Vec2 c = a + b;
    cout << c.x << "," << c.y;
    return 0;
}`,
    options: ['4,7', '3,10', '1,2', '编译报错'],
    answer: 0,
    answerText: '4,7',
    hint: 'a + b 等价于 a.operator+(b)。',
    steps: [
      '<code>a + b</code> 调用成员函数 <code>a.operator+(b)</code>。',
      '返回新结构体 <code>{1+3, 2+5}</code> 即 <code>{4, 7}</code>，输出 <code>4,7</code>。'
    ],
    pitfall: '重载 +、==、< 等不修改左操作数的运算符时，记得在末尾加上 const，参数用 const 引用。'
  },
  {
    id: 'oop_09',
    cat: 'cpp_oop',
    type: 'output',
    diff: '提高',
    sub: '虚函数与多态动态绑定',
    filename: 'virtual_poly.cpp',
    prompt: '基类指针指向派生类对象，注意 f1 有 virtual 而 f2 没有！输出什么？',
    code: `#include <iostream>
using namespace std;
class Base {
public:
    virtual void f1() { cout << "B1 "; }
    void f2()         { cout << "B2 "; }
};
class Derived : public Base {
public:
    void f1() override { cout << "D1 "; }
    void f2()          { cout << "D2 "; }
};
int main() {
    Derived d;
    Base *p = &d;
    p->f1();
    p->f2();
    return 0;
}`,
    options: ['D1 B2 ', 'D1 D2 ', 'B1 B2 ', 'B1 D2 '],
    answer: 0,
    answerText: 'D1 B2 ',
    hint: '有 virtual 看指针实际指向的对象类型（动态绑定）；没 virtual 只看指针声明类型（静态绑定）。',
    steps: [
      '<code>f1()</code> 是虚函数，运行时查虚函数表，调用实际对象 <code>Derived</code> 的版本，输出 <code>D1 </code>。',
      '<code>f2()</code> 不是虚函数，编译期就按指针类型 <code>Base*</code> 写死了，输出 <code>B2 </code>。'
    ],
    pitfall: '只要类准备做基类被继承，记得给基类析构函数加上 virtual，否则用 Base* delete 子类对象会内存泄漏！'
  },
  {
    id: 'oop_10',
    cat: 'cpp_oop',
    type: 'output',
    diff: '基础',
    sub: 'class 与 struct 默认访问权限区别',
    filename: 'class_vs_struct.cpp',
    prompt: '在 C++ 中，class 和 struct 唯一的语法默认区别体现在下面哪一点？',
    code: `struct S { int x; };
class  C { int x; };`,
    options: ['struct 默认成员和继承都是 public，class 默认都是 private', 'struct 不能写成员函数和构造函数', 'struct 不能被继承', 'struct 只能放在栈上，不能用 new 创建'],
    answer: 0,
    answerText: 'struct 默认成员和继承都是 public，class 默认都是 private',
    hint: 'C++ 里 struct 和 class 能力完全等价，都能写构造、析构、继承、虚函数！',
    steps: [
      'C++ 的 <code>struct</code> 与 <code>class</code> 功能完全一致，唯一的语法差别就是默认访问控制与默认继承方式：<code>struct</code> 默认 <code>public</code>，<code>class</code> 默认 <code>private</code>。',
      '所以刷算法题时常用 <code>struct Node</code> 省去写 <code>public:</code>。'
    ],
    pitfall: '别把 C 语言的限制套到 C++ 上——C++ 的 struct 完全可以拥有构造函数和成员函数。'
  },

  // ==================== 6. 常用 STL 容器与算法 (cpp_stl) ====================
  {
    id: 'stl_01',
    cat: 'cpp_stl',
    type: 'output',
    diff: '基础',
    sub: 'vector 构造参数 (n, val) 与 {n, val} 区别',
    filename: 'vec_init.cpp',
    prompt: '圆括号和花括号只差两个符号，vector 里装的东西完全不同！输出是什么？',
    code: `#include <iostream>
#include <vector>
using namespace std;
int main() {
    vector<int> v1(3, 5);
    vector<int> v2{3, 5};
    cout << v1.size() << ":" << v1[0] << " "
         << v2.size() << ":" << v2[0];
    return 0;
}`,
    options: ['3:5 2:3', '2:3 2:3', '3:5 3:5', '3:3 2:5'],
    answer: 0,
    answerText: '3:5 2:3',
    hint: 'v1(3, 5) 是“3 个 5”；v2{3, 5} 是初始化列表“元素 3 和元素 5”。',
    steps: [
      '<code>vector&lt;int&gt; v1(3, 5)</code> 构造了 3 个元素，每个都是 <code>5</code>，即 <code>[5, 5, 5]</code>。',
      '<code>vector&lt;int&gt; v2{3, 5}</code> 优先匹配初始化列表，只有 2 个元素 <code>[3, 5]</code>。'
    ],
    pitfall: '刷题开指定大小的数组一律用圆括号 vector<int> v(n, 0);，千万别手滑写成花括号！'
  },
  {
    id: 'stl_02',
    cat: 'cpp_stl',
    type: 'output',
    diff: '基础',
    sub: 'string 的 substr 参数含义',
    filename: 'str_substr.cpp',
    prompt: '注意 C++ 的 substr 第二个参数是“长度”不是“结束下标”！输出是什么？',
    code: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string s = "ABCDEFG";
    cout << s.substr(2, 3);
    return 0;
}`,
    options: ['CDE', 'CD', 'CDEF', 'BCD'],
    answer: 0,
    answerText: 'CDE',
    hint: '从下标 2（字符 \'C\'）开始，截取长度为 3 的子串。',
    steps: [
      '<code>s[2]</code> 是 <code>\'C\'</code>。',
      'C++ 的 <code>s.substr(pos, len)</code> 第二个参数表示<strong>截取长度</strong>，从 C 往后数 3 个字符即 <code>CDE</code>。'
    ],
    pitfall: '别和 Python 切片 s[2:3] 或 Java substring(2, 3) 搞混！C++ 第二个参数永远是长度 len。'
  },
  {
    id: 'stl_03',
    cat: 'cpp_stl',
    type: 'output',
    diff: '基础',
    sub: 'std::sort 区间左闭右开与自定义降序',
    filename: 'stl_sort.cpp',
    prompt: '下面代码中 sort 只排了局部区间，最终完整数组输出什么？',
    code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    vector<int> v = {9, 1, 5, 3, 2};
    sort(v.begin() + 1, v.begin() + 4, greater<int>());
    for (int x : v) cout << x << " ";
    return 0;
}`,
    options: ['9 5 3 1 2 ', '9 5 3 2 1 ', '9 1 3 5 2 ', '5 9 3 1 2 '],
    answer: 0,
    answerText: '9 5 3 1 2 ',
    hint: 'STL 算法区间永远是左闭右开 [first, last)，不包含 last 指向的下标 4！',
    trace: [
      { step: '排序范围', state: '下标 [1, 4) 即下标 1, 2, 3 的元素 {1, 5, 3}' },
      { step: '降序排序', state: '{1, 5, 3} 排成 {5, 3, 1}；下标 0(9) 和 4(2) 不动' }
    ],
    steps: [
      '<code>[v.begin()+1, v.begin()+4)</code> 只包含下标 <code>1, 2, 3</code>（即 <code>1, 5, 3</code>），不含下标 <code>4</code>。',
      '使用 <code>greater&lt;int&gt;()</code> 降序排列后变为 <code>5, 3, 1</code>，整个数组输出 <code>9 5 3 1 2 </code>。'
    ],
    pitfall: 'STL 中所有范围都是左闭右开 [begin, end)，所以对普通数组 a[n] 排序写 sort(a, a + n)，不要写 a + n - 1。'
  },
  {
    id: 'stl_04',
    cat: 'cpp_stl',
    type: 'output',
    diff: '提高',
    sub: 'map 下标访问不存在的键会自动插入！',
    filename: 'map_trap.cpp',
    prompt: '下面代码只是在 if 里查了一下 mp["C++"]，并没有手动插入，最后 mp.size() 是多少？',
    code: `#include <iostream>
#include <map>
#include <string>
using namespace std;
int main() {
    map<string, int> mp;
    mp["C"] = 90;
    if (mp["C++"] == 0) {
        cout << mp.size();
    }
    return 0;
}`,
    options: ['2', '1', '编译报错', '不输出任何内容'],
    answer: 0,
    answerText: '2',
    hint: 'map 的 operator[] 只要发现键不存在，就会自动新建一个键值对（值默认初始化为 0）！',
    trace: [
      { step: 'mp["C"] = 90', state: 'mp = { "C": 90 }，size = 1' },
      { step: 'mp["C++"]', state: '键不存在，自动插入 { "C++": 0 } 并返回 0！size 变成 2' }
    ],
    steps: [
      '<code>mp["C++"]</code> 发现键不存在时，会自动在 <code>map</code> 里插入 <code>{"C++", 0}</code>。',
      '因此条件 <code>== 0</code> 成立，且此时 <code>mp.size()</code> 已经变成了 <code>2</code>。'
    ],
    pitfall: '仅仅想判断键在不在 map 里，一定要用 mp.count(key) 或 mp.find(key) != mp.end()，千万别用 mp[key]！'
  },
  {
    id: 'stl_05',
    cat: 'cpp_stl',
    type: 'output',
    diff: '基础',
    sub: 'set 自动去重与升序排列',
    filename: 'stl_set.cpp',
    prompt: '往 set 里插入一批重复数字后，输出 size 和第一个元素：',
    code: `#include <iostream>
#include <set>
using namespace std;
int main() {
    set<int> s = {5, 2, 5, 1, 2, 8};
    cout << s.size() << " " << *s.begin();
    return 0;
}`,
    options: ['4 1', '6 5', '4 5', '6 1'],
    answer: 0,
    answerText: '4 1',
    hint: 'std::set 底层是红黑树，自动去重且按升序排好。',
    steps: [
      '去重并升序后集合元素为 <code>{1, 2, 5, 8}</code>，共 4 个元素。',
      '<code>*s.begin()</code> 即最小元素 <code>1</code>，输出 <code>4 1</code>。'
    ],
    pitfall: 'set 的迭代器不支持随机加减（不能写 s.begin() + 2），只能 ++ / -- 或用 std::next。'
  },
  {
    id: 'stl_06',
    cat: 'cpp_stl',
    type: 'output',
    diff: '基础',
    sub: 'pair 默认按第一关键字优先比较',
    filename: 'stl_pair.cpp',
    prompt: '对 vector<pair<int, int>> 排序后，排在最前面的是哪一组？',
    code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    vector<pair<int, int>> v = { {2, 5}, {1, 9}, {2, 1} };
    sort(v.begin(), v.end());
    cout << v[0].first << "," << v[0].second << " "
         << v[1].first << "," << v[1].second;
    return 0;
}`,
    options: ['1,9 2,1', '2,1 1,9', '1,9 2,5', '2,5 2,1'],
    answer: 0,
    answerText: '1,9 2,1',
    hint: 'pair 自带字典序比较：先比 first，first 相等再比 second。',
    steps: [
      '先按 <code>first</code> 升序：<code>{1, 9}</code> 最小排在 <code>v[0]</code>。',
      '两个 <code>first == 2</code> 的比较 <code>second</code>：<code>1 < 5</code>，所以 <code>{2, 1}</code> 排在 <code>v[1]</code>。'
    ],
    pitfall: '遇到“按总分排、同分按学号排”的题，直接存 pair 或写 lambda 比较器最省代码。'
  },
  {
    id: 'stl_07',
    cat: 'cpp_stl',
    type: 'output',
    diff: '基础',
    sub: 'priority_queue 默认是大根堆',
    filename: 'stl_pq.cpp',
    prompt: '下面优先队列连续弹出一次后，输出的两个数字是什么？',
    code: `#include <iostream>
#include <queue>
using namespace std;
int main() {
    priority_queue<int> pq;
    pq.push(10); pq.push(30); pq.push(20);
    int a = pq.top(); pq.pop();
    int b = pq.top();
    cout << a << " " << b;
    return 0;
}`,
    options: ['30 20', '10 20', '10 30', '20 30'],
    answer: 0,
    answerText: '30 20',
    hint: 'C++ 的 priority_queue 默认最大的在堆顶！',
    steps: [
      '插入 10、30、20 后，大根堆堆顶是 <code>30</code>。',
      '<code>pop()</code> 弹出 30 后，新的堆顶是 <code>20</code>，输出 <code>30 20</code>。'
    ],
    pitfall: '要小根堆时写法是 priority_queue<int, vector<int>, greater<int>> pq;，很多人面试/刷题容易忘中间那个 vector<int>。'
  },
  {
    id: 'stl_08',
    cat: 'cpp_stl',
    type: 'output',
    diff: '基础',
    sub: 'stack 与 queue 的出队顺序对比',
    filename: 'stack_queue.cpp',
    prompt: '同样按 1、2、3 顺序压入栈和队列，分别取顶部/队首输出：',
    code: `#include <iostream>
#include <stack>
#include <queue>
using namespace std;
int main() {
    stack<int> st; queue<int> q;
    for (int x : {1, 2, 3}) { st.push(x); q.push(x); }
    st.pop(); q.pop();
    cout << st.top() << " " << q.front();
    return 0;
}`,
    options: ['2 2', '3 1', '1 3', '2 3'],
    answer: 0,
    answerText: '2 2',
    hint: '栈后进先出弹掉 3 剩 2 在顶；队列先进先出弹掉 1 剩 2 在队首。',
    steps: [
      '<code>st</code> 依次压入 1, 2, 3，<code>pop()</code> 弹出栈顶 <code>3</code>，新栈顶 <code>st.top() == 2</code>。',
      '<code>q</code> 依次入队 1, 2, 3，<code>pop()</code> 弹出队首 <code>1</code>，新队首 <code>q.front() == 2</code>。'
    ],
    pitfall: '注意 C++ 中 st.pop() 和 q.pop() 返回值都是 void！必须先用 top()/front() 取值，再调 pop()。'
  },
  {
    id: 'stl_09',
    cat: 'cpp_stl',
    type: 'output',
    diff: '提高',
    sub: 'lower_bound 返回第一个 >= target 的位置',
    filename: 'lower_bound.cpp',
    prompt: '对有序 vector 使用 lower_bound 找 5，输出下标是多少？',
    code: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    vector<int> v = {1, 3, 5, 5, 7, 9};
    auto it1 = lower_bound(v.begin(), v.end(), 5);
    auto it2 = upper_bound(v.begin(), v.end(), 5);
    cout << (it1 - v.begin()) << " " << (it2 - v.begin());
    return 0;
}`,
    options: ['2 4', '2 3', '3 4', '1 4'],
    answer: 0,
    answerText: '2 4',
    hint: 'lower_bound 找第一个 >= 5；upper_bound 找第一个 > 5（严格大于）。',
    steps: [
      '第一个 <code>>= 5</code> 的元素在下标 <code>2</code>。',
      '第一个 <code>> 5</code> 的元素是 <code>7</code>，在下标 <code>4</code>。',
      '顺便一提，<code>it2 - it1 = 4 - 2 = 2</code> 正好就是 <code>5</code> 出现的次数！'
    ],
    pitfall: '使用 lower_bound / upper_bound 前数组必须先有序，否则结果完全错误。'
  },
  {
    id: 'stl_10',
    cat: 'cpp_stl',
    type: 'output',
    diff: '基础',
    sub: 'string::find 没找到时返回 string::npos',
    filename: 'str_find.cpp',
    prompt: '在字符串中查找子串，下面代码输出什么？',
    code: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string s = "hello_cpp";
    size_t p1 = s.find("cpp");
    size_t p2 = s.find("java");
    cout << p1 << " " << (p2 == string::npos ? -1 : (int)p2);
    return 0;
}`,
    options: ['6 -1', '5 -1', '6 0', '7 -1'],
    answer: 0,
    answerText: '6 -1',
    hint: 'h(0) e(1) l(2) l(3) o(4) _(5) c(6)，没找到返回无符号最大值 string::npos。',
    steps: [
      '<code>"cpp"</code> 从索引 <code>6</code> 开始出现，故 <code>p1 == 6</code>。',
      '<code>"java"</code> 不存在，<code>find</code> 返回 <code>string::npos</code>，三目运算符输出 <code>-1</code>。'
    ],
    pitfall: '判断 find 找没找到一律写 pos != string::npos，不要拿无符号 size_t 去和 < 0 比较（无符号数永远 >= 0）！'
  }
];
