import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Cpu, Cog, Building2, Zap, Radio, BookOpen } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { Branch } from '@/types';

const branchesInfo: { branch: Branch; icon: any; description: string }[] = [
  { branch: 'CSE', icon: Cpu, description: 'Computer Science & Engineering' },
  { branch: 'Mechanical', icon: Cog, description: 'Mechanical Engineering' },
  { branch: 'Civil', icon: Building2, description: 'Civil Engineering' },
  { branch: 'EEE', icon: Zap, description: 'Electrical & Electronics Engineering' },
  { branch: 'EC', icon: Radio, description: 'Electronics & Communication' },
];

const roadmap: Record<Branch, { sem: number; title: string; topics: string[] }[]> = {
  CSE: [
    { sem: 1, title: 'Foundation', topics: ['Programming basics', 'Maths', 'DS basics'] },
    { sem: 2, title: 'Core Concepts', topics: ['Data Structures', 'Discrete Math', 'OOP'] },
    { sem: 3, title: 'Systems', topics: ['Operating Systems', 'Database I', 'Algorithms'] },
    { sem: 4, title: 'Advanced', topics: ['DB II', 'Computer Networks', 'Design'] },
    { sem: 5, title: 'Specialization I', topics: ['ML Intro', 'Web Dev', 'Software Engineering'] },
    { sem: 6, title: 'Specialization II', topics: ['AI basics', 'Cloud', 'Security'] },
    { sem: 7, title: 'Projects', topics: ['Major Project', 'Internship', 'Elective'] },
    { sem: 8, title: 'Finalization', topics: ['Thesis', 'Industry Prep', 'Advanced Elective'] },
  ],
  Mechanical: [
    { sem: 1, title: 'Basics', topics: ['Mechanics', 'Materials', 'Maths'] },
    { sem: 2, title: 'Core', topics: ['Thermodynamics', 'Engineering Mechanics', 'Manufacturing'] },
    { sem: 3, title: 'Systems', topics: ['Fluid Mechanics', 'Machine Design', 'CAD'] },
    { sem: 4, title: 'Advanced', topics: ['Heat Transfer', 'Dynamics', 'Control Systems'] },
    { sem: 5, title: 'Specialization', topics: ['Automotive', 'Robotics', 'Production'] },
    { sem: 6, title: 'Applications', topics: ['CFD', 'Advanced Manufacturing'] },
    { sem: 7, title: 'Projects', topics: ['Design Project', 'Internship'] },
    { sem: 8, title: 'Finalization', topics: ['Thesis', 'Industry Consultancy'] },
  ],
  Civil: [
    { sem: 1, title: 'Foundation', topics: ['Engineering Maths', 'Mechanics'] },
    { sem: 2, title: 'Materials', topics: ['Materials Science', 'Surveying'] },
    { sem: 3, title: 'Structures', topics: ['Structural Analysis', 'Concrete'] },
    { sem: 4, title: 'Fluids & Geotech', topics: ['Fluid Mechanics', 'Geotechnical'] },
    { sem: 5, title: 'Design', topics: ['Transportation', 'Water Resources'] },
    { sem: 6, title: 'Construction Tech', topics: ['Construction Mgmt', 'Estimation'] },
    { sem: 7, title: 'Project Stage', topics: ['Project Work', 'Field Training'] },
    { sem: 8, title: 'Placement Ready', topics: ['Advanced Design', 'Professional Practice'] },
  ],
  EEE: [
    { sem: 1, title: 'Foundation', topics: ['Circuits', 'Maths', 'Physics'] },
    { sem: 2, title: 'Electronics', topics: ['Analog', 'Digital', 'Signals'] },
    { sem: 3, title: 'Systems', topics: ['Power Systems', 'Electromagnetics'] },
    { sem: 4, title: 'Control', topics: ['Control Systems', 'Embedded'] },
    { sem: 5, title: 'Specialization', topics: ['Power Electronics', 'Renewables'] },
    { sem: 6, title: 'Applications', topics: ['Industrial Automation', 'Smart Grids'] },
    { sem: 7, title: 'Project Phase', topics: ['Capstone Project', 'Internship'] },
    { sem: 8, title: 'Industry', topics: ['Advanced Topics', 'Professional Skills'] },
  ],
  EC: [
    { sem: 1, title: 'Intro', topics: ['Basic Electronics', 'Maths'] },
    { sem: 2, title: 'Signals', topics: ['Digital Logic', 'Signals & Systems'] },
    { sem: 3, title: 'Communication', topics: ['Analog Comms', 'Networks'] },
    { sem: 4, title: 'Processing', topics: ['DSP', 'Microprocessors'] },
    { sem: 5, title: 'Specialization', topics: ['Wireless', 'VLSI basics'] },
    { sem: 6, title: 'Advanced', topics: ['RF', 'Embedded Systems'] },
    { sem: 7, title: 'Project', topics: ['Mini Project', 'Internship'] },
    { sem: 8, title: 'Finish', topics: ['Thesis', 'Advanced Design'] },
  ],
};

const schemes = ['2021', '2022'];

const Starlight: React.FC = () => {
  const user = getCurrentUser();
  const navigate = useNavigate();
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [selectedScheme, setSelectedScheme] = useState<string>(schemes[0]);

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  if (!user) return null;

  const openSemPage = (branch: Branch, scheme: string, sem: number) => {
    navigate(`/menu/${branch}/${scheme}/sem-${sem}`);
  };

  // safe extracted roadmap for the selected branch
  const branchRoadmap = selectedBranch ? roadmap[selectedBranch as Branch] : [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <section className="container py-12">
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Starlight Road</h1>
              <p className="text-muted-foreground">Curated roadmap collections for each branch</p>
            </div>

            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              <div className="flex items-center gap-2">
                {schemes.map((s) => (
                  <Button
                    key={s}
                    variant={s === selectedScheme ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setSelectedScheme(s)}
                  >
                    {s}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Branch cards */}
        {!selectedBranch && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mb-8">
            {branchesInfo.map(({ branch, icon: Icon, description }) => (
              <Card
                key={branch}
                className="cursor-pointer hover:shadow hover:-translate-y-1 transition p-4"
                onClick={() => setSelectedBranch(branch)}
              >
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-primary/10 p-2">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-sm">{branch}</CardTitle>
                      <CardDescription className="text-xs">{description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm text-muted-foreground mt-2">
                    Quick roadmap for {branch}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* If branch selected -> show roadmap */}
        {selectedBranch && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold">{selectedBranch} — Roadmap ({selectedScheme})</h2>
                <p className="text-sm text-muted-foreground">Click a semester to view or open notes for it.</p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setSelectedBranch(null)}>Back to branches</Button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {branchRoadmap.length > 0 ? branchRoadmap.map((r) => (
                <Card key={r.sem} className="p-4">
                  <CardHeader>
                    <div className="flex items-center justify-between w-full">
                      <div>
                        <CardTitle className="text-sm">Semester {r.sem}</CardTitle>
                        <CardDescription className="text-xs">{r.title}</CardDescription>
                      </div>
                      <div className="text-xs text-muted-foreground">S{r.sem}</div>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 mb-3">
                      {r.topics.map((t) => <li key={t}>{t}</li>)}
                    </ul>

                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => openSemPage(selectedBranch as Branch, selectedScheme, r.sem)}>
                        View Notes
                      </Button>
                      <Button size="sm" onClick={() => openSemPage(selectedBranch as Branch, selectedScheme, r.sem)}>
                        Open Sem
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )) : (
                <div className="text-muted-foreground">No roadmap available for this branch.</div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default Starlight;