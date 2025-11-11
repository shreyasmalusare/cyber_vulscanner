import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Filter,
  SortAsc,
  Download,
  Clock,
  Target,
  Shield,
  AlertCircle,
  X,
} from 'lucide-react';
import VulnCard from './VulnCard';
import { Button } from './ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Badge } from './ui/badge';
import { toast } from '../hooks/use-toast';

/**
 * Dashboard Component
 * 
 * Main vulnerability dashboard with:
 * - Summary statistics
 * - Filters (severity, type)
 * - Sorting (severity, CVSS, date)
 * - Export functionality
 * - Vulnerability cards grid
 */
const Dashboard = ({ scanResults, onVulnClick }) => {
  const [severityFilter, setSeverityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('severity');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter and sort vulnerabilities
  const filteredVulns = useMemo(() => {
    let filtered = scanResults.vulnerabilities || [];

    // Apply severity filter
    if (severityFilter !== 'all') {
      filtered = filtered.filter((v) => v.severity === severityFilter);
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (v) =>
          v.title.toLowerCase().includes(query) ||
          v.description.toLowerCase().includes(query) ||
          v.affectedEndpoint.toLowerCase().includes(query)
      );
    }

    // Sort
    const severityOrder = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };
    filtered.sort((a, b) => {
      if (sortBy === 'severity') {
        return severityOrder[a.severity] - severityOrder[b.severity];
      }
      if (sortBy === 'cvss') {
        return (b.cvss || 0) - (a.cvss || 0);
      }
      if (sortBy === 'date') {
        return new Date(b.timestamp) - new Date(a.timestamp);
      }
      return 0;
    });

    return filtered;
  }, [scanResults.vulnerabilities, severityFilter, sortBy, searchQuery]);

  const handleExport = (format) => {
    if (format === 'json') {
      const blob = new Blob([JSON.stringify(scanResults, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `scan-report-${scanResults.scanId}.json`;
      a.click();
      toast({
        title: 'Exported',
        description: 'Scan results exported as JSON',
      });
    } else if (format === 'pdf') {
      // Placeholder for PDF export
      toast({
        title: 'PDF Export',
        description: 'PDF export feature coming soon',
      });
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8">
      {/* Summary Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 glass-panel neon-glow-cyan rounded-2xl p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-heading text-2xl font-bold text-white text-glow-cyan">
              Scan Results
            </h2>
            <div className="mt-1 flex items-center gap-2 text-sm text-gray-400">
              <Target className="h-4 w-4" />
              <span>{scanResults.targetUrl}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => handleExport('json')}
              variant="outline"
              size="sm"
              className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10"
            >
              <Download className="mr-2 h-4 w-4" />
              Export JSON
            </Button>
            <Button
              onClick={() => handleExport('pdf')}
              variant="outline"
              size="sm"
              className="border-purple-500/30 text-purple-400 hover:bg-purple-500/10"
            >
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="rounded-lg bg-black/40 p-4">
            <div className="text-3xl font-bold text-white">{scanResults.totalFindings}</div>
            <div className="text-sm text-gray-400">Total Findings</div>
          </div>
          <div className="rounded-lg bg-black/40 p-4">
            <div className="text-3xl font-bold text-red-400">{scanResults.summary.critical}</div>
            <div className="text-sm text-gray-400">Critical</div>
          </div>
          <div className="rounded-lg bg-black/40 p-4">
            <div className="text-3xl font-bold text-orange-400">{scanResults.summary.high}</div>
            <div className="text-sm text-gray-400">High</div>
          </div>
          <div className="rounded-lg bg-black/40 p-4">
            <div className="text-3xl font-bold text-amber-400">{scanResults.summary.medium}</div>
            <div className="text-sm text-gray-400">Medium</div>
          </div>
          <div className="rounded-lg bg-black/40 p-4">
            <div className="text-3xl font-bold text-cyan-400">{scanResults.summary.low}</div>
            <div className="text-sm text-gray-400">Low</div>
          </div>
        </div>

        {/* Scan Info */}
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>Duration: {formatDuration(scanResults.duration)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span>Scan Type: {scanResults.scanType}</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            <span>Risk Score: {scanResults.riskScore}/100</span>
          </div>
        </div>
      </motion.div>

      {/* Filters and Search */}
      <div className="mb-6 flex flex-wrap items-center gap-4">
        {/* Search */}
        <div className="flex-1 min-w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search vulnerabilities..."
            className="w-full rounded-lg border border-cyan-500/30 bg-black/40 px-4 py-2 text-white placeholder-gray-500 focus-neon"
          />
        </div>

        {/* Severity Filter */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-gray-400" />
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-40 bg-black/40 border-cyan-500/30 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[#0f0f14] border-cyan-500/30">
              <SelectItem value="all" className="text-white">All Severity</SelectItem>
              <SelectItem value="critical" className="text-white">Critical</SelectItem>
              <SelectItem value="high" className="text-white">High</SelectItem>
              <SelectItem value="medium" className="text-white">Medium</SelectItem>
              <SelectItem value="low" className="text-white">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <SortAsc className="h-4 w-4 text-gray-400" />
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-40 bg-black/40 border-cyan-500/30 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-[#0f0f14] border-cyan-500/30">
              <SelectItem value="severity" className="text-white">By Severity</SelectItem>
              <SelectItem value="cvss" className="text-white">By CVSS</SelectItem>
              <SelectItem value="date" className="text-white">By Date</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Clear Filters */}
        {(severityFilter !== 'all' || searchQuery) && (
          <Button
            onClick={() => {
              setSeverityFilter('all');
              setSearchQuery('');
            }}
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-white"
          >
            <X className="mr-1 h-4 w-4" />
            Clear
          </Button>
        )}
      </div>

      {/* Results Count */}
      <div className="mb-4 text-sm text-gray-400">
        Showing {filteredVulns.length} of {scanResults.vulnerabilities.length} vulnerabilities
      </div>

      {/* Vulnerability Cards */}
      {filteredVulns.length === 0 ? (
        <div className="glass-panel rounded-lg p-12 text-center">
          <Shield className="mx-auto h-16 w-16 text-gray-600 mb-4" />
          <p className="text-gray-400">No vulnerabilities found matching your filters.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredVulns.map((vuln, index) => (
            <motion.div
              key={vuln.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.05 }}
            >
              <VulnCard vulnerability={vuln} onClick={() => onVulnClick(vuln)} />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Dashboard;