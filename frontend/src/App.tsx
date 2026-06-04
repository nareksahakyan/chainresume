import { useState, useEffect } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { formatDistanceToNow, shortAddr } from "./utils";

const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ABI = [
  { name: "setProfile", type: "function", stateMutability: "nonpayable", inputs: [{ name: "name", type: "string" }, { name: "userBio", type: "string" }], outputs: [] },
  { name: "addExperience", type: "function", stateMutability: "nonpayable", inputs: [{ name: "role", type: "string" }, { name: "company", type: "string" }, { name: "period", type: "string" }, { name: "description", type: "string" }], outputs: [{ name: "", type: "uint256" }] },
  { name: "verify", type: "function", stateMutability: "nonpayable", inputs: [{ name: "person", type: "address" }, { name: "expIdx", type: "uint256" }], outputs: [] },
  { name: "getResume", type: "function", stateMutability: "view", inputs: [{ name: "addr", type: "address" }], outputs: [{ name: "", type: "tuple[]", components: [{ name: "role", type: "string" }, { name: "company", type: "string" }, { name: "period", type: "string" }, { name: "description", type: "string" }, { name: "verifications", type: "uint256" }, { name: "addedAt", type: "uint256" }] }] },
  { name: "displayName", type: "function", stateMutability: "view", inputs: [{ name: "", type: "address" }], outputs: [{ name: "", type: "string" }] },
  { name: "bio", type: "function", stateMutability: "view", inputs: [{ name: "", type: "address" }], outputs: [{ name: "", type: "string" }] },
  { name: "hasVerified", type: "function", stateMutability: "view", inputs: [{ name: "", type: "address" }, { name: "", type: "uint256" }, { name: "", type: "address" }], outputs: [{ name: "", type: "bool" }] },
] as const;

const ACCENT = "#60a5fa";

export default function App() {
  const { address } = useAccount();
  const [tab, setTab] = useState<"my" | "view" | "add">("my");
  const [viewAddr, setViewAddr] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [period, setPeriod] = useState("");
  const [description, setDescription] = useState("");
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { writeContract, isPending } = useWriteContract();
  const { isSuccess } = useWaitForTransactionReceipt({ hash: txHash });
  const { data: myName } = useReadContract({ address: ADDR, abi: ABI, functionName: "displayName", args: address ? [address] : undefined, query: { enabled: !!address } });
  const { data: myBio } = useReadContract({ address: ADDR, abi: ABI, functionName: "bio", args: address ? [address] : undefined, query: { enabled: !!address } });
  const { data: myResume, refetch } = useReadContract({ address: ADDR, abi: ABI, functionName: "getResume", args: address ? [address] : undefined, query: { enabled: !!address } });
  const { data: viewResume } = useReadContract({ address: ADDR, abi: ABI, functionName: "getResume", args: viewAddr.startsWith("0x") ? [viewAddr as `0x${string}`] : undefined, query: { enabled: viewAddr.startsWith("0x") } });
  const { data: viewName } = useReadContract({ address: ADDR, abi: ABI, functionName: "displayName", args: viewAddr.startsWith("0x") ? [viewAddr as `0x${string}`] : undefined, query: { enabled: viewAddr.startsWith("0x") } });

  useEffect(() => { if (isSuccess) { refetch(); setRole(""); setCompany(""); setPeriod(""); setDescription(""); setTxHash(undefined); } }, [isSuccess]);

  const myExp = (myResume as any[]) ?? [];
  const viewExp = (viewResume as any[]) ?? [];

  return (
    <div style={{ minHeight: "100vh", background: "#080b14" }}>
      <div style={{ maxWidth: 600, margin: "0 auto", padding: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: ACCENT }}>📋 ChainResume</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>On-chain work history</div>
          </div>
          <ConnectButton />
        </div>

        <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
          {(["my", "view", "add"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ flex: 1, padding: 8, borderRadius: 8, border: "none", cursor: "pointer", background: tab === t ? ACCENT : "#1e293b", color: tab === t ? "#000" : "#fff", fontWeight: 600, fontSize: 12 }}>
              {t === "my" ? "My Resume" : t === "view" ? "View Others" : "+ Add"}
            </button>
          ))}
        </div>

        {tab === "my" && (
          !address ? <div style={{ textAlign: "center", color: "#64748b", padding: 40 }}>Connect wallet first</div> : (
            <div>
              {/* Profile */}
              <div style={{ background: "#1e293b", borderRadius: 12, padding: 16, marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <div>
                    <div style={{ color: ACCENT, fontSize: 16, fontWeight: 700 }}>{(myName as string) || "Set your name"}</div>
                    <div style={{ color: "#64748b", fontSize: 12 }}>{shortAddr(address)}</div>
                    {myBio && <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 4 }}>{myBio as string}</div>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                  <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Display name..." style={{ flex: 1, background: "#0f172a", border: "1px solid #334155", borderRadius: 6, padding: "6px 10px", color: "#e2e8f0", fontSize: 12 }} />
                  <input value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="Short bio..." style={{ flex: 2, background: "#0f172a", border: "1px solid #334155", borderRadius: 6, padding: "6px 10px", color: "#e2e8f0", fontSize: 12 }} />
                  <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "setProfile", args: [editName, editBio] }, { onSuccess: h => setTxHash(h) })} disabled={!editName || isPending} style={{ padding: "6px 12px", background: ACCENT, color: "#000", border: "none", borderRadius: 6, cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Save</button>
                </div>
              </div>
              {/* Experience */}
              {myExp.map((e: any, i: number) => (
                <div key={i} style={{ background: "#1e293b", borderRadius: 10, padding: "14px 16px", marginBottom: 8, borderLeft: `3px solid ${ACCENT}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ color: ACCENT, fontWeight: 700, fontSize: 14 }}>{e.role}</span>
                    <span style={{ color: "#4ade80", fontSize: 12 }}>✓ {e.verifications.toString()} verifications</span>
                  </div>
                  <div style={{ color: "#e2e8f0", fontSize: 13 }}>{e.company}</div>
                  <div style={{ color: "#64748b", fontSize: 12 }}>{e.period}</div>
                  {e.description && <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 4 }}>{e.description}</div>}
                </div>
              ))}
              {myExp.length === 0 && <div style={{ textAlign: "center", color: "#64748b", padding: 20 }}>No experience added. Click "+ Add" to start.</div>}
            </div>
          )
        )}

        {tab === "view" && (
          <div>
            <input value={viewAddr} onChange={e => setViewAddr(e.target.value)} placeholder="Enter address (0x...)..." style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 13, boxSizing: "border-box", marginBottom: 12 }} />
            {viewName && <div style={{ color: ACCENT, fontWeight: 700, fontSize: 16, marginBottom: 8 }}>{viewName as string}</div>}
            {viewExp.map((e: any, i: number) => (
              <div key={i} style={{ background: "#1e293b", borderRadius: 10, padding: "14px 16px", marginBottom: 8, borderLeft: `3px solid ${ACCENT}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                  <span style={{ color: ACCENT, fontWeight: 700, fontSize: 14 }}>{e.role}</span>
                  <span style={{ color: "#4ade80", fontSize: 12 }}>✓ {e.verifications.toString()}</span>
                </div>
                <div style={{ color: "#e2e8f0", fontSize: 13 }}>{e.company} • {e.period}</div>
                {e.description && <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 4 }}>{e.description}</div>}
                {address && viewAddr.toLowerCase() !== address.toLowerCase() && (
                  <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "verify", args: [viewAddr as `0x${string}`, BigInt(i)] }, { onSuccess: h => setTxHash(h) })} disabled={isPending} style={{ marginTop: 8, padding: "4px 12px", background: "#4ade8022", color: "#4ade80", border: "1px solid #4ade8044", borderRadius: 6, cursor: "pointer", fontSize: 11 }}>
                    ✓ Verify
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "add" && (
          <div style={{ background: "#1e293b", borderRadius: 12, padding: 20 }}>
            {!address ? <div style={{ textAlign: "center", color: "#64748b", padding: 24 }}>Connect wallet first</div> : (
              <>
                <input value={role} onChange={e => setRole(e.target.value)} placeholder="Job title / role..." style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 13, boxSizing: "border-box", marginBottom: 10 }} />
                <input value={company} onChange={e => setCompany(e.target.value)} placeholder="Company / organization..." style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 13, boxSizing: "border-box", marginBottom: 10 }} />
                <input value={period} onChange={e => setPeriod(e.target.value)} placeholder="Period (e.g. 2022–2024)..." style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 13, boxSizing: "border-box", marginBottom: 10 }} />
                <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Short description..." rows={2} style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "10px 12px", color: "#e2e8f0", fontSize: 13, resize: "vertical", boxSizing: "border-box", marginBottom: 14 }} />
                <button onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "addExperience", args: [role, company, period, description] }, { onSuccess: h => setTxHash(h) })} disabled={!role || !company || isPending} style={{ width: "100%", padding: 12, background: role && company ? ACCENT : "#334155", color: "#000", border: "none", borderRadius: 8, cursor: role && company ? "pointer" : "not-allowed", fontWeight: 700, fontSize: 15 }}>
                  {isPending ? "Adding..." : isSuccess ? "✅ Added!" : "📋 Add Experience"}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
