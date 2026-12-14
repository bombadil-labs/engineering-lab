#include <algorithm>
#include <array>
#include <bit>
#include <cassert>
#include <cstdint>
#include <iostream>
#include <vector>
using namespace std;
using U=uint32_t;
const int rules[3]={30,45,110};
vector<int> seeds; vector<array<array<int,34>,3>> states;
int rot(int x){return ((x<<1)|(x>>11))&4095;}
int step(int x,int r){int y=0;for(int i=0;i<12;i++){int a=(x>>((i+11)%12))&1,b=(x>>i)&1,c=(x>>((i+1)%12))&1;y|=((r>>(4*a+2*b+c))&1)<<i;}return y;}
using Tr=array<vector<U>,3>;
vector<Tr> traces(int D,int g,int k,int dir){vector<Tr> v(seeds.size());for(int s=0;s<(int)seeds.size();s++)for(int r=0;r<3;r++){auto &z=v[s][r];for(int start=1;start<=4;start++)for(int p=0;p<12;p++){U w=0;for(int t=0;t<D-g;t++){bool moved=t>=k;int time=start+t+(moved?g:0),pos=(p+(moved?dir:0)+12)%12;w=(w<<1)|((states[s][r][time]>>pos)&1);}z.push_back(w);}sort(z.begin(),z.end());z.erase(unique(z.begin(),z.end()),z.end());}return v;}
bool clash(const vector<U>&a,const vector<U>&b){for(U x:a)for(U y:b)if(popcount(x^y)<=2)return true;return false;}
struct Solver{bool adj[80][80]{};vector<int> best,cur;long long nodes=0;void dfs(vector<int> P){++nodes;vector<int> order,colors;int col=0;while(!P.empty()){++col;vector<int> same,next;for(int v:P){bool fits=true;for(int w:same)if(adj[v][w]){fits=false;break;}if(fits){same.push_back(v);order.push_back(v);colors.push_back(col);}else next.push_back(v);}P.swap(next);}for(int i=(int)order.size()-1;i>=0;i--){if(cur.size()+colors[i]<=best.size())return;int v=order[i];cur.push_back(v);vector<int> q;for(int j=0;j<i;j++)if(adj[v][order[j]])q.push_back(order[j]);if(q.empty()){if(cur.size()>best.size())best=cur;}else dfs(q);cur.pop_back();}}};
struct Out{int opt,eligible,edges;long long nodes;vector<int> book;};
Out solve(int D,int g,int k,int dir){auto v=traces(D,g,k,dir);Solver s;vector<int> P;for(int i=0;i<80;i++){bool bad=false;for(int r=0;r<3;r++)for(int q=r+1;q<3;q++)bad|=clash(v[i][r],v[i][q]);if(!bad)P.push_back(i);}int edges=0;for(int i:P)for(int j:P)if(i<j){bool bad=false;for(int r=0;r<3&&!bad;r++)for(int q=0;q<3&&!bad;q++)bad=clash(v[i][r],v[j][q]);if(!bad){s.adj[i][j]=s.adj[j][i]=true;edges++;}}s.dfs(P);vector<int> book;for(int i:s.best)book.push_back(seeds[i]);sort(book.begin(),book.end());return {(int)book.size(),(int)P.size(),edges,s.nodes,book};}
int main(){for(int x=0;x<4096;x++)if(popcount((U)x)==6){int y=rot(x),m=x;for(int i=1;i<12;i++,y=rot(y))m=min(m,y);if(m==x)seeds.push_back(x);}assert(seeds.size()==80);for(int x:seeds){array<array<int,34>,3> st{};for(int r=0;r<3;r++){st[r][0]=x;for(int t=1;t<34;t++)st[r][t]=step(st[r][t-1],rules[r]);}states.push_back(st);}cout<<"D,g,k,dir,opt,eligible,edges,nodes,book\n";for(int D=26;D<=28;D++){for(int g=0;g<=1;g++){for(int k=1;k<D-g;k++)for(int dir:{-1,1}){auto a=solve(D,g,k,dir);cout<<D<<','<<g<<','<<k<<','<<dir<<','<<a.opt<<','<<a.eligible<<','<<a.edges<<','<<a.nodes<<',';for(int v:a.book)cout<<v<<';';cout<<'\n';}}auto a=solve(D,0,D,0);cout<<D<<",0,"<<D<<",0,"<<a.opt<<','<<a.eligible<<','<<a.edges<<','<<a.nodes<<',';for(int v:a.book)cout<<v<<';';cout<<'\n';}}
