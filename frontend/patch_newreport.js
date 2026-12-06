const fs = require('fs');

const path = 'src/pages/NewReport.tsx';
let content = fs.readFileSync(path, 'utf8');

const oldImports = `import {
  Upload, Sparkles, CheckCircle, X,
  AlertCircle, ArrowRight, Brain,
  ChevronDown, ChevronUp, Building2, Shield, BarChart3,
} from 'lucide-react';`;

const newImports = `import {
  Upload, Sparkles, CheckCircle, X,
  AlertCircle, ArrowRight, Brain,
  ChevronDown, ChevronUp, Building2, Shield, BarChart3,
} from 'lucide-react';`;

const oldSection = `            {!hasImage ? (
              <div onClick={handleImageUpload} className="border-2 border-dashed border-border rounded-xl h-48 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors">
                <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mb-3"><Upload className="w-5 h-5 text-text-secondary" /></div>
                <p className="text-sm font-medium text-text-primary">Click to upload a photo</p>
                <p className="text-[11px] text-text-secondary mt-1">JPG, JPEG, PNG</p>
              </div>
            ) : (
              <div className="relative h-48 rounded-xl overflow-hidden border border-border">
                <img src="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=1000" className="w-full h-full object-cover" alt="Issue" />
                <button type="button" onClick={handleClearImage} className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-text-primary px-3 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1 hover:bg-white"><X className="w-3 h-3" /> Replace</button>
              </div>
            )}

            {/* AI Analysis Card */}
            {(aiLoading || aiResult) && (
              <div className={\`rounded-xl p-4 border \${aiResult?.status === 'error' ? 'bg-critical-pale border-red-200' : 'bg-info-pale border-blue-100'}\`}>
                <div className="flex gap-3 items-start">
                  <div className={\`w-9 h-9 rounded-full flex items-center justify-center shrink-0 \${aiLoading ? 'bg-blue-100' : aiResult?.status === 'error' ? 'bg-red-100' : 'bg-blue-100'}\`}>
                    <Brain className={\`w-4.5 h-4.5 \${aiLoading ? 'text-info animate-pulse' : aiResult?.status === 'error' ? 'text-critical' : 'text-info'}\`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-text-primary mb-1">
                      {aiLoading ? 'AI Image Analysis…' : aiResult?.status === 'error' ? 'AI Analysis Error' : aiResult?.status === 'uncertain' ? 'AI Analysis — Low Confidence' : 'AI Category Prediction'}
                    </h3>

                    {aiLoading && <p className="text-xs text-text-secondary">CLIP model is evaluating your image against {getAllCategories().length} civic categories…</p>}

                    {aiResult && aiResult.status !== 'error' && (
                      <>
                        {/* Top prediction */}
                        <div className="bg-white border border-blue-200 rounded-lg p-3 mb-3 mt-2">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[11px] font-bold text-text-muted uppercase tracking-wider">Predicted Category</span>
                            <span className="text-[10px] font-mono text-text-muted">similarity: {aiResult.topScore.toFixed(4)}</span>
                          </div>
                          <p className="text-sm font-bold text-text-primary">{aiResult.topCategory}</p>
                          <div className="flex items-center gap-2 mt-1.5">
                            <Building2 className="w-3 h-3 text-primary" />
                            <span className="text-[11px] text-primary font-medium">{aiResult.topDepartment}</span>
                          </div>
                        </div>

                        {/* Severity + Priority row */}
                        <div className="grid grid-cols-2 gap-2 mb-3">
                          <div className="bg-white border border-orange-200 rounded-lg p-2.5">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1"><Shield className="w-3 h-3" /> Severity</div>
                            <p className={\`text-sm font-bold \${aiResult.severityLabel === 'Critical' ? 'text-critical' : aiResult.severityLabel === 'High' ? 'text-orange-600' : aiResult.severityLabel === 'Medium' ? 'text-warning' : 'text-primary'}\`}>{aiResult.severityLabel}</p>
                            <p className="text-[10px] text-text-secondary mt-0.5 leading-relaxed">{aiResult.severityExplanation}</p>
                          </div>
                          <div className="bg-white border border-border rounded-lg p-2.5">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-text-muted mb-1"><BarChart3 className="w-3 h-3" /> Priority</div>
                            <p className={\`text-sm font-bold \${aiResult.priorityLevel === 'Critical' ? 'text-critical' : aiResult.priorityLevel === 'High' ? 'text-warning' : 'text-text-primary'}\`}>
                              {aiResult.priorityLevel} <span className="text-[11px] font-mono text-text-muted">({aiResult.priorityScore})</span>
                            </p>
                            <div className="text-[10px] text-text-secondary mt-0.5 space-y-0.5">
                              <p>Base: {aiResult.priorityBreakdown.baseCategoryScore} | Sev: +{aiResult.priorityBreakdown.severityContribution}</p>
                              <p>Hazard: +{aiResult.priorityBreakdown.hazardBonus} | Count: +{aiResult.priorityBreakdown.countBonus}</p>
                            </div>
                          </div>
                        </div>

                        {/* Alternative predictions */}
                        <button type="button" onClick={() => setShowAiAlts(!showAiAlts)} className="text-[11px] text-info font-medium flex items-center gap-1 hover:underline">
                          {showAiAlts ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          {showAiAlts ? 'Hide' : 'Show'} alternative predictions
                        </button>
                        {showAiAlts && (
                          <div className="mt-2 space-y-1">
                            {aiResult.predictions.slice(1, 5).map((p) => (
                              <div key={p.category} className="flex items-center justify-between bg-white rounded-md px-3 py-1.5 border border-border">
                                <span className="text-[11px] text-text-primary font-medium">{p.category}</span>
                                <span className="text-[10px] font-mono text-text-muted">{p.score.toFixed(4)}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Confirm / Change */}
                        {aiResult.status === 'uncertain' && (
                          <p className="text-[11px] text-warning mt-2 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Low confidence — please verify or change the category below.</p>
                        )}
                      </>
                    )}
                    {aiResult?.status === 'error' && <p className="text-xs text-critical">{aiResult.errorMessage}</p>}
                  </div>
                </div>
              </div>
            )}`;

const newSection = `            {!hasImage ? (
              <div onClick={handleImageUpload} className="border-2 border-dashed border-border rounded-xl h-48 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 hover:border-primary/40 cursor-pointer transition-all">
                <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mb-3 text-text-secondary"><Upload className="w-5 h-5" /></div>
                <p className="text-sm font-semibold text-text-primary">Click to upload a photo</p>
                <p className="text-[11px] text-text-secondary mt-1">JPG, JPEG, PNG</p>
              </div>
            ) : (
              <div className="relative h-56 rounded-[16px] overflow-hidden border border-border shadow-sm group">
                <img src="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=1000" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="Issue" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-transparent pointer-events-none" />
                <button type="button" onClick={handleClearImage} className="absolute top-4 right-4 bg-white/95 backdrop-blur-md text-text-primary px-4 py-2 rounded-full text-[11px] font-bold shadow-lg flex items-center gap-1.5 hover:bg-white transition-all hover:scale-105"><X className="w-3.5 h-3.5" /> Replace Image</button>
              </div>
            )}

            {/* AI Analysis Card */}
            {(aiLoading || aiResult) && (
              <div className={\`relative overflow-hidden rounded-[16px] p-5 border transition-all duration-500 \${aiResult?.status === 'error' ? 'bg-critical-pale border-red-200' : 'bg-gradient-to-br from-[#F4F9FF] to-white border-blue-200 shadow-sm'}\`}>
                {/* Decorative background element */}
                <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
                
                <div className="flex gap-4 items-start relative z-10">
                  <div className={\`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm transition-colors duration-500 \${aiLoading ? 'bg-white border border-blue-100' : aiResult?.status === 'error' ? 'bg-white' : 'bg-gradient-to-br from-blue-600 to-indigo-600'}\`}>
                    <Brain className={\`w-6 h-6 \${aiLoading ? 'text-info animate-pulse' : aiResult?.status === 'error' ? 'text-critical' : 'text-white'}\`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-bold text-gray-900 mb-1">
                      {aiLoading ? 'CivicRoot AI is analyzing...' : aiResult?.status === 'error' ? 'Analysis Failed' : aiResult?.status === 'uncertain' ? 'Analysis Complete (Low Confidence)' : 'AI Image Analysis Complete'}
                    </h3>

                    {aiLoading && (
                      <div className="mt-4 space-y-3">
                        <p className="text-xs text-text-secondary">Extracting features and comparing against civic categories...</p>
                        <div className="w-full bg-blue-100 rounded-full h-1.5 overflow-hidden">
                          <div className="bg-blue-500 h-1.5 rounded-full animate-[progress_1.5s_ease-in-out_infinite] w-1/3" />
                        </div>
                      </div>
                    )}

                    {aiResult && aiResult.status !== 'error' && (
                      <div className="mt-5 space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">
                        {/* Top prediction */}
                        <div className="bg-white border border-blue-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-bold text-info uppercase tracking-wider flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-blue-500" /> Predicted Category</span>
                            <span className="text-[10px] font-mono font-medium text-gray-400 bg-gray-50 px-2 py-0.5 rounded-md border border-gray-100">sim: {aiResult.topScore.toFixed(3)}</span>
                          </div>
                          <p className="text-lg font-bold text-gray-900">{aiResult.topCategory}</p>
                          <div className="flex items-center gap-1.5 mt-2.5">
                            <Building2 className="w-3.5 h-3.5 text-primary" />
                            <span className="text-[11px] text-primary font-semibold">Routed to: {aiResult.topDepartment}</span>
                          </div>
                        </div>

                        {/* Severity + Priority row */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2"><Shield className="w-3.5 h-3.5 text-gray-400" /> Severity Assessment</div>
                            <p className={\`text-base font-bold \${aiResult.severityLabel === 'Critical' ? 'text-critical' : aiResult.severityLabel === 'High' ? 'text-orange-600' : aiResult.severityLabel === 'Medium' ? 'text-warning' : 'text-primary'}\`}>{aiResult.severityLabel}</p>
                            <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed">{aiResult.severityExplanation}</p>
                          </div>
                          <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2"><BarChart3 className="w-3.5 h-3.5 text-gray-400" /> Priority Calculation</div>
                            <p className={\`text-base font-bold \${aiResult.priorityLevel === 'Critical' ? 'text-critical' : aiResult.priorityLevel === 'High' ? 'text-warning' : 'text-text-primary'}\`}>
                              {aiResult.priorityLevel} <span className="text-[11px] font-mono text-gray-400 ml-1">({aiResult.priorityScore} pts)</span>
                            </p>
                            <div className="text-[10px] text-gray-400 mt-1.5 space-y-0.5 font-mono">
                              <p>Base: {aiResult.priorityBreakdown.baseCategoryScore} | Sev: +{aiResult.priorityBreakdown.severityContribution}</p>
                              <p>Hzrd: +{aiResult.priorityBreakdown.hazardBonus} | Cnt: +{aiResult.priorityBreakdown.countBonus}</p>
                            </div>
                          </div>
                        </div>

                        {/* Alternative predictions */}
                        <div className="pt-2">
                          <button type="button" onClick={() => setShowAiAlts(!showAiAlts)} className="text-[11px] text-info font-bold uppercase tracking-wider flex items-center gap-1 hover:text-blue-700 transition-colors bg-blue-50/50 px-3 py-1.5 rounded-full">
                            {showAiAlts ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            {showAiAlts ? 'Hide' : 'Show'} alternative predictions
                          </button>
                          {showAiAlts && (
                            <div className="mt-3 space-y-1.5 animate-in slide-in-from-top-2 fade-in duration-300">
                              {aiResult.predictions.slice(1, 4).map((p) => (
                                <div key={p.category} className="flex items-center justify-between bg-white/80 rounded-lg px-3 py-2 border border-blue-100/50 shadow-sm">
                                  <span className="text-xs text-gray-700 font-medium">{p.category}</span>
                                  <div className="flex items-center gap-3">
                                    <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden"><div className="h-full bg-blue-400 rounded-full" style={{ width: \`\${p.score * 100}%\` }} /></div>
                                    <span className="text-[10px] font-mono text-gray-400 w-8 text-right">{p.score.toFixed(3)}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Confirm / Change */}
                        {aiResult.status === 'uncertain' && (
                          <div className="bg-warning-pale border border-orange-200 text-warning text-xs p-3.5 rounded-xl flex items-start gap-2 mt-3 shadow-sm">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <p className="leading-relaxed">Low confidence match. Please verify the suggested category below or select the correct one manually.</p>
                          </div>
                        )}
                      </div>
                    )}
                    {aiResult?.status === 'error' && <p className="text-xs text-critical mt-2">{aiResult.errorMessage}</p>}
                  </div>
                </div>
              </div>
            )}`;

content = content.replace(oldSection, newSection);
fs.writeFileSync(path, content);
